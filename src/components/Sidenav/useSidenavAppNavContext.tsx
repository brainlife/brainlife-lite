import { useAuth } from '@/contexts/AuthContext';
import { isAppAdmin } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavAppNavContext(pathname: string): {
    isOnAppDetailPage: boolean;
    isAppMember: boolean | null;
} {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const appId = useMemo(() => {
        const appMatch = matchPath({ path: '/apps/:appId/*', end: true }, pathname);
        return appMatch?.params.appId;
    }, [pathname]);
    const { data: app, isLoading } = useQuery(appQueries.detail(appId));

    return useMemo(() => {
        if (!appId) {
            return { isOnAppDetailPage: false, isAppMember: null };
        }

        if (isLoading) {
            return { isOnAppDetailPage: true, isAppMember: null };
        }

        if (!app) {
            return { isOnAppDetailPage: true, isAppMember: false };
        }

        return {
            isOnAppDetailPage: true,
            isAppMember: isAppAdmin(app, userId),
        };
    }, [app, appId, isLoading, userId]);
}

export default useSidenavAppNavContext;
