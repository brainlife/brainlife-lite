import { isPublicResource } from '@/features/Resources/ResourcesPage.helpers';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavResourceNavContext(pathname: string): {
    isOnResourceDetailPage: boolean;
    isResourceMember: boolean | null;
} {
    const resourceId = useMemo(() => {
        const resourceMatch = matchPath({ path: '/resources/:resourceId/*', end: true }, pathname);
        return resourceMatch?.params.resourceId;
    }, [pathname]);
    const { data: resource, isLoading } = useQuery(resourceQueries.resource.byId(resourceId));

    return useMemo(() => {
        if (!resourceId) {
            return { isOnResourceDetailPage: false, isResourceMember: null };
        }

        if (isLoading) {
            return { isOnResourceDetailPage: true, isResourceMember: null };
        }

        if (!resource) {
            return { isOnResourceDetailPage: true, isResourceMember: false };
        }

        return {
            isOnResourceDetailPage: true,
            isResourceMember: !isPublicResource(resource),
        };
    }, [isLoading, resource, resourceId]);
}

export default useSidenavResourceNavContext;
