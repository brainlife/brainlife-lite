import { isResourceAdmin, isResourceOwner } from '@/domains/resource/Resource.helpers';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { ownedResources, projectResources, summarizeComputeByResource } from '@/domains/resource/Resource.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';
import useDashboardRuns from '@/domains/task/useDashboardRuns';

/**
 * Resources the user owns or administers, busiest first, each with the user's role on it. With a project scope:
 * the resources that project can use, with its jobs, running runs and weekly trend on each.
 */
function useDashboardManagedResources(userId: string | undefined, scope?: DashboardScope) {
    const { sub } = useDashboardProjects(userId, scope);
    const { data, isLoading } = useQuery(resourceQueries.list());
    const runs = useDashboardRuns('recent', userId, scope);
    const scopedProject = scope?.project;
    const resources = useMemo(() => {
        const all = data?.resources ?? [];
        const projectJobs = new Map(
            scopedProject
                ? summarizeComputeByResource([scopedProject]).map((total) => [total.resourceId, total.runs])
                : []
        );
        const projectRuns = new Map(runs.resourceRuns.map((resourceRuns) => [resourceRuns.resourceId, resourceRuns]));
        return (scopedProject ? projectResources(all, scopedProject) : ownedResources(all, sub)).map((resource) => {
            const total = resource.stats?.total;
            const usage = scopedProject
                ? {
                      jobs: projectJobs.get(resource._id ?? '') ?? 0,
                      running: projectRuns.get(resource._id ?? '')?.running ?? 0,
                      trend: projectRuns.get(resource._id ?? '')?.weekly ?? [],
                  }
                : {
                      jobs: (total?.finished ?? 0) + (total?.failed ?? 0),
                      running: total?.running ?? 0,
                      trend: (resource.stats?.recent_job_counts ?? []).map(([, count]) => count),
                  };
            return {
                resource,
                role: isResourceOwner(resource, sub)
                    ? ('owner' as const)
                    : isResourceAdmin(resource, sub)
                      ? ('admin' as const)
                      : ('user' as const),
                ...usage,
            };
        });
    }, [data, sub, scopedProject, runs.resourceRuns]);
    // scoped running counts and trends come from the runs, so they would read 0 until those load
    return {
        resources,
        isLoading: isLoading || (!!scope && runs.isLoading),
        isReady: !isLoading && (!scope || runs.isReady),
    };
}

export default useDashboardManagedResources;
