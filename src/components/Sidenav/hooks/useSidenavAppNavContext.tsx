import { appQueries } from '@/hooks/appQueries';
import { IApp } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function isPublicApp(app: IApp): boolean {
    return (app.projects?.length ?? 0) === 0;
}

function useSidenavAppNavContext(pathname: string): {
    isOnAppDetailPage: boolean;
    isAppMember: boolean | null;
} {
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
            isAppMember: !isPublicApp(app),
        };
    }, [app, appId, isLoading]);
}

export default useSidenavAppNavContext;
