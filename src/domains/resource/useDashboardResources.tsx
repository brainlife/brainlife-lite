import { resourceQueries } from '@/domains/resource/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { summarizeComputeByResource } from '@/domains/resource/Resource.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';
import useDashboardRuns from '@/domains/task/useDashboardRuns';

/**
 * Compute hours per resource across the user's projects, each resource's record, and a trend (recent jobs, or the
 * scoped project's runs per week).
 */
function useDashboardResources(userId: string | undefined, scope?: DashboardScope) {
    const { projects, isLoading: projectsLoading } = useDashboardProjects(userId, scope);
    const resources = useQuery(resourceQueries.list());
    const runs = useDashboardRuns('recent', userId, scope);
    const totals = useMemo(() => summarizeComputeByResource(projects), [projects]);
    const resourcesById = useMemo(
        () => new Map((resources.data?.resources ?? []).map((resource) => [resource._id, resource])),
        [resources.data]
    );
    const projectScoped = !!scope;
    const trends = useMemo(
        () =>
            new Map<string | undefined, number[]>(
                projectScoped
                    ? runs.resourceRuns.map(({ resourceId, weekly }) => [resourceId, weekly])
                    : [...resourcesById].map(([resourceId, resource]) => [
                          resourceId,
                          (resource.stats?.recent_job_counts ?? []).map(([, count]) => count),
                      ])
            ),
        [projectScoped, runs.resourceRuns, resourcesById]
    );
    return {
        totals,
        resourcesById,
        trends,
        isLoading: projectsLoading,
        isReady: !projectsLoading && !resources.isLoading && (!scope || runs.isReady),
    };
}

export default useDashboardResources;
