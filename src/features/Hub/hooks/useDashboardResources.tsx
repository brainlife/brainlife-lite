import { resourceQueries } from '@/hooks/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { summarizeComputeByResource } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from './useDashboardProjects';
import useDashboardRuns from './useDashboardRuns';

function useDashboardResources(scope?: DashboardScope) {
    const { projects, isLoading: projectsLoading } = useDashboardProjects(scope);
    const resources = useQuery(resourceQueries.list());
    const runs = useDashboardRuns('recent', scope);
    const totals = useMemo(() => summarizeComputeByResource(projects), [projects]);
    const resourcesById = useMemo(
        () => new Map((resources.data?.resources ?? []).map((resource) => [resource._id, resource])),
        [resources.data]
    );
    const trends = useMemo(
        () =>
            new Map<string | undefined, number[]>(
                scope
                    ? runs.resourceRuns.map(({ resourceId, weekly }) => [resourceId, weekly])
                    : [...resourcesById].map(([resourceId, resource]) => [
                          resourceId,
                          (resource.stats?.recent_job_counts ?? []).map(([, count]) => count),
                      ])
            ),
        [scope, runs.resourceRuns, resourcesById]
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
