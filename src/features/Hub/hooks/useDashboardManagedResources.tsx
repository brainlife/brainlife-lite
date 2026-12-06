import { isResourceAdmin, isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { resourceQueries } from '@/hooks/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { ownedResources, projectResources } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from './useDashboardProjects';

/**
 * Resources the user owns or administers, busiest first, each with the user's role on it. With a `scope`, the
 * resources that project can use instead (enabled for it, or run on by it).
 */
function useDashboardManagedResources(scope?: DashboardScope) {
    const { sub } = useDashboardProjects(scope);
    const { data, isLoading } = useQuery(resourceQueries.list());
    const scopedProject = scope?.project;
    const resources = useMemo(() => {
        const all = data?.resources ?? [];
        return (scopedProject ? projectResources(all, scopedProject) : ownedResources(all, sub)).map((resource) => ({
            resource,
            role: isResourceOwner(resource, sub)
                ? ('owner' as const)
                : isResourceAdmin(resource, sub)
                  ? ('admin' as const)
                  : ('user' as const),
        }));
    }, [data, sub, scopedProject]);
    return { resources, isLoading, isReady: !isLoading };
}

export default useDashboardManagedResources;
