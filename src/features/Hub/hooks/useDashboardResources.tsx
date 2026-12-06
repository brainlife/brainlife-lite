import { resourceQueries } from '@/hooks/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { summarizeComputeByResource } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from './useDashboardProjects';

/**
 * Compute hours per resource across the user's projects (or in the `scope` project), and each resource's record
 * (status, recent jobs).
 */
function useDashboardResources(scope?: DashboardScope) {
    const { projects, isLoading: projectsLoading } = useDashboardProjects(scope);
    const resources = useQuery(resourceQueries.list());
    const totals = useMemo(() => summarizeComputeByResource(projects), [projects]);
    const resourcesById = useMemo(
        () => new Map((resources.data?.resources ?? []).map((resource) => [resource._id, resource])),
        [resources.data]
    );
    return { totals, resourcesById, isLoading: projectsLoading, isReady: !projectsLoading && !resources.isLoading };
}

export default useDashboardResources;
