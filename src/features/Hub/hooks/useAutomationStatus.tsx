import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { IApp } from '@/models/App.model';
import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export interface IAutomationRuleStatus {
    ruleId?: string;
    id: string; // unique identifier for the group (could be ruleId or groupId)
    name?: string;
    projectName?: string;
    projectId?: string;
    lastUpdated?: string;
    counts: {
        waiting?: number;
        requested?: number;
        failed?: number;
        finished?: number;
        stopped?: number;
        running?: number;
        archived?: number;
    };
    children?: IAutomationRuleStatus[];
}

/**
 * Custom hook to fetch and process automation status for user's projects
 *
 * This hook:
 * 1. Fetches all projects the user is a member/admin of
 * 2. Extracts groups from the project.pipelines
 * 3. Fetches rules from the database for each project
 * 4. Yields rules for display either as a standalone rule or as a child of a group
 */
function useAutomationStatus() {
    const { auth } = useAuth();
    const userSub = auth.payload.sub?.toString();

    // Step 1: Fetch all projects the user is a member/admin of
    const {
        data: projects,
        isLoading: projectsLoading,
        isError: projectsError,
    } = useQuery(projectQueries.list.userProjects(userSub));

    // Step 2: Extract the projectIds and just the ruleGroups. Ignore extracting the rules for now
    const { projectIdMap, groupMap, ruleGroupMap } = useMemo(() => {
        const projectIdMap = new Map<string, IProject>();
        const groupMap = new Map<string, IProjectPipelineGroup>();
        const ruleGroupMap = new Map<string, string>();

        if (!projects?.adminOf && !projects?.memberOf) {
            return { projectIds: [], groupMap: groupMap, ruleGroupMap };
        }

        const userProjects = [...(projects?.adminOf ?? []), ...(projects?.memberOf ?? [])];

        userProjects.forEach((project) => {
            if (!project._id) return;

            projectIdMap.set(project._id, project);

            project.pipelines?.items?.forEach((item) => {
                if (item.type !== 'group') return;

                // create new group status obj
                const group = item as IProjectPipelineGroup;
                const groupId = group.id;
                if (!groupId) return;
                groupMap.set(groupId, { ...group });

                group.items?.forEach((ruleItem) => {
                    if (ruleItem.type !== 'rule' || !ruleItem.ruleId) return;
                    ruleGroupMap.set(ruleItem.ruleId, groupId);
                });
            });
        });

        return {
            projectIdMap,
            groupMap: groupMap,
            ruleGroupMap,
        };
    }, [projects]);

    // const thirtyDaysAgoISOString = useMemo(() => {
    //     return getThirtyDaysAgoISOString();
    // }, []);

    // Step 3: Fetch rules for each project. This is more robust as we grab it directly from the database
    const {
        data: rules,
        isLoading: rulesLoading,
        isError: rulesError,
    } = useQuery(ruleQueries.projects.ids(Array.from(projectIdMap?.keys() ?? []), true, undefined));

    // Step 4: Process and structure the data
    const processedData = useMemo<IAutomationRuleStatus[]>(() => {
        const groupStatusMap = new Map<string, IAutomationRuleStatus>();
        if (!projectIdMap || !rules || !groupMap || !ruleGroupMap) return [];

        rules.forEach((rule) => {
            if (!rule._id || !rule.project) return;
            const ruleProject = projectIdMap.get(rule.project);
            if (!ruleProject) return;

            // rule is a standalone rule
            if (!ruleGroupMap.has(rule._id)) {
                groupStatusMap.set(rule._id, {
                    ruleId: rule._id,
                    id: rule._id,
                    projectName: ruleProject.name,
                    projectId: ruleProject._id,
                    name: (rule.app as IApp)?.name,
                    counts: rule.stats?.tasks ?? {},
                    lastUpdated: rule.update_date,
                });
                return;
            }

            // rule is a child of a group
            const groupId = ruleGroupMap.get(rule._id);
            if (!groupId) return;
            const group = groupMap.get(groupId);
            if (!group) return;

            // group already exists in the map, add to group children
            if (groupStatusMap.has(groupId)) {
                const groupStatus = groupStatusMap.get(groupId);
                if (!groupStatus) return;

                if (
                    !groupStatus.lastUpdated ||
                    (rule.update_date &&
                        new Date(rule.update_date).getTime() > new Date(groupStatus.lastUpdated).getTime())
                ) {
                    groupStatus.lastUpdated = rule.update_date;
                }

                groupStatus.children?.push({
                    ruleId: rule._id,
                    id: rule._id,
                    name: (rule.app as IApp)?.name,
                    projectName: ruleProject.name,
                    projectId: ruleProject._id,
                    counts: rule.stats?.tasks ?? {},
                    lastUpdated: rule.update_date,
                });

                return;
            }

            // group does not exist in the map, create a new group status object
            groupStatusMap.set(groupId, {
                ruleId: rule._id,
                id: groupId,
                name: group.name,
                projectName: ruleProject.name,
                projectId: ruleProject._id,
                children: [],
                counts: {},
            });
        });

        const statuses = Array.from(groupStatusMap.values());
        return statuses.sort((a, b) => {
            if (!a.lastUpdated && !b.lastUpdated) return 0;
            if (!a.lastUpdated) return 1;
            if (!b.lastUpdated) return -1;
            return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        });
    }, [projectIdMap, rules, groupMap, ruleGroupMap]);

    return {
        data: processedData,
        isLoading: projectsLoading || rulesLoading,
        isError: projectsError || rulesError,
    };
}

export default useAutomationStatus;
