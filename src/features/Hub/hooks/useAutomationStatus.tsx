import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { IApp } from '@/models/App.model';
import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { IProject } from '@/models/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { getThirtyDaysAgoISOString } from './useRecentTaskUpdates';

export interface IAutomationRuleStatus {
    ruleId?: string;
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
    const { projectIdMap, groupStatusMap, ruleGroupMap } = useMemo(() => {
        const projectIdMap = new Map<string, IProject>();
        const groupStatusMap = new Map<string, IAutomationRuleStatus>();
        const ruleGroupMap = new Map<string, string>();

        if (!projects?.owns && !projects?.memberOf) {
            return { projectIds: [], groupStatusMap, ruleGroupMap };
        }

        const userProjects = [...(projects?.owns ?? []), ...(projects?.memberOf ?? [])];

        userProjects.forEach((project) => {
            if (!project._id) return;

            projectIdMap.set(project._id, project);

            project.pipelines?.items?.forEach((item) => {
                if (item.type !== 'group') return;

                // create new group status obj
                const group = item as IProjectPipelineGroup;
                const groupId = group.id;
                if (!groupId) return;
                groupStatusMap.set(groupId, {
                    name: group.name,
                    projectName: project.name,
                    projectId: project._id,
                    counts: {},
                    children: [],
                });

                group.items?.forEach((ruleItem) => {
                    if (ruleItem.type !== 'rule' || !ruleItem.ruleId) return;
                    ruleGroupMap.set(ruleItem.ruleId, groupId);
                });
            });
        });

        return {
            projectIdMap,
            groupStatusMap,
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
        if (!projectIdMap || !rules || !groupStatusMap || !ruleGroupMap) return [];

        rules.forEach((rule) => {
            if (!rule._id || !rule.project) return;

            const ruleProject = projectIdMap.get(rule.project);
            if (!ruleProject) return;

            if (ruleGroupMap.has(rule._id)) {
                // rule is a child of a group
                const groupId = ruleGroupMap.get(rule._id);
                if (!groupId) return;

                const group = groupStatusMap.get(groupId);
                if (!group) return;

                if (
                    !group.lastUpdated ||
                    (rule.update_date && new Date(rule.update_date).getTime() > new Date(group.lastUpdated).getTime())
                ) {
                    group.lastUpdated = rule.update_date;
                }

                group.children?.push({
                    ruleId: rule._id,
                    name: (rule.app as IApp)?.name,
                    projectName: ruleProject.name,
                    projectId: ruleProject._id,
                    counts: rule.stats?.tasks ?? {},
                });
            } else {
                // rule is a standalone rule
                groupStatusMap.set(rule._id, {
                    ruleId: rule._id,
                    projectName: ruleProject.name,
                    projectId: ruleProject._id,
                    name: (rule.app as IApp)?.name,
                    counts: rule.stats?.tasks ?? {},
                    lastUpdated: rule.update_date,
                });
            }
        });

        const statuses = Array.from(groupStatusMap.values());
        return statuses.sort((a, b) => {
            if (!a.lastUpdated && !b.lastUpdated) return 0;
            if (!a.lastUpdated) return 1;
            if (!b.lastUpdated) return -1;
            return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        });
    }, [projectIdMap, rules, groupStatusMap, ruleGroupMap]);

    return {
        data: processedData,
        isLoading: projectsLoading || rulesLoading,
        isError: projectsError || rulesError,
    };
}

export default useAutomationStatus;
