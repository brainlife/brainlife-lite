import { isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { resourceQueries } from '@/hooks/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { ownedResources } from '../Hub.helpers';
import useDashboardProjects from './useDashboardProjects';

/** Resources the user owns or administers, busiest first, each with the user's role on it. */
function useDashboardManagedResources() {
    const { sub } = useDashboardProjects();
    const { data, isLoading } = useQuery(resourceQueries.list());
    const resources = useMemo(
        () =>
            ownedResources(data?.resources ?? [], sub).map((resource) => ({
                resource,
                role: isResourceOwner(resource, sub) ? ('owner' as const) : ('admin' as const),
            })),
        [data, sub]
    );
    return { resources, isLoading, isReady: !isLoading };
}

export default useDashboardManagedResources;
