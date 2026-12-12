import { useAuth } from '@/contexts/AuthContext';
import { sortAppsByName } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { IApp } from '@/domains/app/App.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function useAllApps() {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString() ?? undefined;
    const publicAppsQuery = useQuery(appQueries.list());
    const myAppsQuery = useQuery(appQueries.byUserId(userId));

    const myAppIds = useMemo(
        () => new Set((myAppsQuery.data?.apps ?? []).map((app) => app._id)),
        [myAppsQuery.data?.apps]
    );

    const apps = useMemo(() => {
        const appsById = new Map<string, IApp>();
        for (const app of [...(publicAppsQuery.data ?? []), ...(myAppsQuery.data?.apps ?? [])]) {
            if (!appsById.has(app._id)) appsById.set(app._id, app);
        }
        return sortAppsByName([...appsById.values()]);
    }, [publicAppsQuery.data, myAppsQuery.data?.apps]);

    return {
        apps,
        myAppIds,
        isLoading: publicAppsQuery.isLoading || myAppsQuery.isLoading,
        isError: publicAppsQuery.isError || myAppsQuery.isError,
    };
}

export default useAllApps;
