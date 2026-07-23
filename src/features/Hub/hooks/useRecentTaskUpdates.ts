import { useAuth } from '@/contexts/AuthContext';
import { instanceQueries } from '@/hooks/instanceQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { IApp } from '@/models/App.model';
import { EBrainlifeServiceName, ETaskStatus, ITask } from '@/models/Instance.model';
import { IProjectPipelineGroup, IRule } from '@/models/Pipeline.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export interface IRecentUpdate {
    name: string | undefined;
    ruleId?: string;
    instanceId?: string;
    ruleGroupId?: string;
    type: 'INSTANCE' | 'RULE' | 'RULE_GROUP';
    projectName: string;
    projectId: string;
    updates: Partial<Record<ETaskStatus, number>>;
    children?: IRecentUpdate[]; // For rule groups
}

export interface IRecentUpdates {
    today: IRecentUpdate[];
    yesterday: IRecentUpdate[];
    pastWeek: IRecentUpdate[];
    pastMonth: IRecentUpdate[];
}

// Helper function to get update date based on task status
const getUpdateDate = (task: ITask): Date | null => {
    switch (task.status) {
        case ETaskStatus.FAILED:
            return task.fail_date ? new Date(task.fail_date) : null;
        case ETaskStatus.REQUESTED:
            return task.request_date ? new Date(task.request_date) : null;
        case ETaskStatus.RUNNING:
            return task.start_date ? new Date(task.start_date) : null;
        case ETaskStatus.FINISHED:
            return task.finish_date ? new Date(task.finish_date) : null;
        case ETaskStatus.REMOVED:
            return task.remove_date ? new Date(task.remove_date) : null;
        default:
            return null;
    }
};

// Helper function to determine time period
const getTimePeriod = (date: Date): 'today' | 'yesterday' | 'pastWeek' | 'pastMonth' => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 7);

    if (date >= todayStart) return 'today';
    if (date >= yesterdayStart) return 'yesterday';
    if (date >= weekStart) return 'pastWeek';
    return 'pastMonth';
};

export const getThirtyDaysAgoISOString = () => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString();
};

// Quick Look ups

// string is the instance Id
type InstanceProjectMap = Map<
    string,
    { groupId: number; projectId: string; projectName: string; instanceName: string }
>;

// string is the rule Id
type RuleGroupMap = Map<string, { groupId: string; groupName: string; projectId: string }>;

/**
 * Custom hook to fetch and process recent task updates for the authenticated user
 *
 * This hook:
 * 1. Fetches all projects the user is a member/admin of
 * 2. Fetches instances updated in the last 30 days
 * 3. Fetches tasks for those instances with status changes in the last 30 days (only for "important" tasks)
 * 4. Fetches rules associated with those tasks
 * 5. Groups and processes the data by time period and rule/instance
 */
export function useRecentTaskUpdates() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();

    // 1. Fetch all projects the user is a member/admin of
    const {
        data: projects,
        isLoading: projectsLoading,
        isError: projectsError,
    } = useQuery(projectQueries.list.userProjects(userSub));

    // Extract group IDs and build rule group mapping
    const { groupIds, ruleGroupMap } = useMemo<{ groupIds: number[]; ruleGroupMap: RuleGroupMap }>(() => {
        const groupIds = new Set<number>();
        const ruleGroupMap: RuleGroupMap = new Map();

        if (!projects?.adminOf && !projects?.memberOf) return { groupIds: [], ruleGroupMap };

        const userProjects = [...(projects?.adminOf ?? []), ...(projects?.memberOf ?? [])];
        userProjects.forEach((project) => {
            if (!project._id) return;
            if (project.group_id) groupIds.add(project.group_id);

            if (!project.pipelines?.items) return;
            project.pipelines.items.forEach((item) => {
                if (item.type !== 'group') return;
                const group = item as IProjectPipelineGroup;
                if (!group.items || !group.id) return;

                group.items.forEach((rule) => {
                    if (!rule.ruleId) return;
                    ruleGroupMap.set(rule.ruleId, {
                        groupId: group.id!,
                        groupName: group.name ?? '',
                        projectId: project._id,
                    });
                });
            });
        });

        return { groupIds: Array.from(groupIds), ruleGroupMap };
    }, [projects]);

    const thirtyDaysAgoISOString = useMemo(() => {
        return getThirtyDaysAgoISOString();
    }, []);

    // Step 2: Fetch recent instances updated in the last 30 days
    const {
        data: recentInstances,
        isLoading: instancesLoading,
        isError: instancesError,
    } = useQuery(
        instanceQueries.filter(
            {
                find: {
                    group_id: { $in: groupIds },
                    update_date: { $gte: thirtyDaysAgoISOString },
                    status: { $ne: 'removed' },
                    'config.brainlife': true,
                    'config.removing': { $exists: false },
                },
                limit: 0,
            },
            groupIds.length > 0
        )
    );

    // Create instance to project mapping
    const { instanceIds, instanceProjectMap } = useMemo<{
        instanceIds: string[];
        instanceProjectMap: InstanceProjectMap;
    }>(() => {
        if (!recentInstances || !projects) return { instanceIds: [], instanceProjectMap: new Map() };

        const map: InstanceProjectMap = new Map();
        const userProjects = [...(projects?.adminOf ?? []), ...(projects?.memberOf ?? [])];

        recentInstances.forEach((instance) => {
            if (!instance._id || !instance.group_id) return;

            // Find the project for this instance's group_id
            const project = userProjects.find((p) => p.group_id === instance.group_id);
            if (!project) return;
            map.set(instance._id, {
                groupId: instance.group_id,
                projectId: project._id,
                projectName: project.name,
                instanceName: instance.name ?? instance.desc ?? '',
            });
        });

        return { instanceIds: Array.from(map.keys()), instanceProjectMap: map };
    }, [recentInstances, projects]);

    // Step 3: Fetch tasks for those instances with status changes in the last 30 days (only for "important" tasks)
    const {
        data: recentTasks,
        isLoading: tasksLoading,
        isError: tasksError,
    } = useQuery(
        taskQueries.filter(
            {
                find: {
                    instance_id: { $in: instanceIds },
                    status: { $ne: ETaskStatus.REMOVED },
                    service: {
                        $nin: [
                            EBrainlifeServiceName.BRAINLIFEAPPSTAGE,
                            EBrainlifeServiceName.BRAINLIFEAPPARCHIVE,
                            EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY,
                        ],
                        $not: { $regex: `^${EBrainlifeServiceName.STARTSWITHVALIDATORSTR}` },
                    },
                    $or: [
                        { status: ETaskStatus.FAILED, fail_date: { $gte: thirtyDaysAgoISOString } },
                        { status: ETaskStatus.REQUESTED, request_date: { $gte: thirtyDaysAgoISOString } },
                        { status: ETaskStatus.RUNNING, start_date: { $gte: thirtyDaysAgoISOString } },
                        { status: ETaskStatus.FINISHED, finish_date: { $gte: thirtyDaysAgoISOString } },
                    ],
                },
            },
            instanceIds.length > 0
        )
    );

    // Extract unique rule IDs from tasks
    const ruleIds = useMemo(() => {
        if (!recentTasks) return [];
        const ids = new Set<string>();
        recentTasks.forEach((task) => {
            const ruleId = task.config?._rule?.id;
            if (!ruleId) return;
            ids.add(ruleId);
        });
        return Array.from(ids);
    }, [recentTasks]);

    // Step 4: Fetch rules for those task ruleIds
    const { data: rules, isLoading: rulesLoading, isError: rulesError } = useQuery(ruleQueries.by.ids(ruleIds));

    // Create a map of rule IDs to rules for quick lookup
    const ruleMap = useMemo(() => {
        const map = new Map<string, IRule>();
        rules?.forEach((rule) => {
            if (!rule._id) return;
            map.set(rule._id, rule);
        });
        return map;
    }, [rules]);

    // Step 6: Process and group tasks
    const processedData = useMemo<IRecentUpdates | null>(() => {
        if (!recentTasks || !instanceProjectMap || !recentInstances) {
            return null;
        }

        const updatePeriods = {
            today: new Map<string, IRecentUpdate>(),
            yesterday: new Map<string, IRecentUpdate>(),
            pastWeek: new Map<string, IRecentUpdate>(),
            pastMonth: new Map<string, IRecentUpdate>(),
        };

        recentTasks.forEach((task) => {
            if (!task.instance_id || !task.status) return;

            const updateDate = getUpdateDate(task);
            if (!updateDate) return;
            const timePeriod = getTimePeriod(updateDate);
            const projectInfo = instanceProjectMap.get(task.instance_id);
            if (!projectInfo) return;

            const ruleId = task.config?._rule?.id;

            // will be undefined if rule is not part of ruleGroup
            const ruleGroup = ruleId ? ruleGroupMap.get(ruleId) : undefined;

            // Determine grouping key: by rule group > rule ID > instance ID
            let groupByKey: string;
            let type: 'RULE_GROUP' | 'RULE' | 'INSTANCE' = 'INSTANCE';
            if (ruleGroup) {
                groupByKey = ruleGroup.groupId;
                type = 'RULE_GROUP';
            } else if (ruleId) {
                groupByKey = ruleId;
                type = 'RULE';
            } else {
                groupByKey = task.instance_id;
                type = 'INSTANCE';
            }

            if (!updatePeriods[timePeriod].has(groupByKey)) {
                const update: IRecentUpdate = {
                    type,
                    name: '',
                    projectName: projectInfo.projectName,
                    projectId: projectInfo.projectId,
                    updates: {},
                };
                if (type === 'RULE_GROUP') {
                    update.ruleGroupId = ruleGroup?.groupId;
                    update.name = ruleGroup?.groupName;
                    update.children = [];
                } else if (type === 'RULE') {
                    update.ruleId = ruleId;
                    update.name = (ruleMap.get(ruleId!)?.app as IApp)?.name;
                } else {
                    update.instanceId = task.instance_id;
                    update.name = instanceProjectMap.get(task.instance_id)?.instanceName;
                }
                updatePeriods[timePeriod].set(groupByKey, update);
            }

            if (type === 'RULE_GROUP') {
                const childRule = updatePeriods[timePeriod]
                    .get(groupByKey)
                    ?.children?.find((child) => child.ruleId === ruleId);

                if (childRule) {
                    childRule.updates[task.status] = (childRule.updates[task.status] || 0) + 1;
                } else {
                    updatePeriods[timePeriod].get(groupByKey)?.children?.push({
                        type: 'RULE',
                        name: (ruleMap.get(ruleId!)?.app as IApp)?.name,
                        projectName: projectInfo.projectName,
                        projectId: projectInfo.projectId,
                        ruleId: ruleId,
                        updates: {
                            [task.status]: 1,
                        },
                    });
                }
            } else {
                const update = updatePeriods[timePeriod].get(groupByKey)!;
                update.updates[task.status] = (update.updates[task.status] || 0) + 1;
            }
        });

        return {
            today: Array.from(updatePeriods.today.values()),
            yesterday: Array.from(updatePeriods.yesterday.values()),
            pastWeek: Array.from(updatePeriods.pastWeek.values()),
            pastMonth: Array.from(updatePeriods.pastMonth.values()),
        };
    }, [recentTasks, instanceProjectMap, recentInstances, ruleMap, ruleGroupMap]);

    return {
        data: processedData,
        isLoading: projectsLoading || instancesLoading || tasksLoading || rulesLoading,
        isError: projectsError || instancesError || tasksError || rulesError,
    };
}
