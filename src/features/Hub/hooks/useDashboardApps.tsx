import { fillMonthlyUsage } from '@/features/Apps/AppPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import useDashboardProjects from './useDashboardProjects';

// usage (runs per month) is loaded for the apps the card lists
export const APPS_WITH_USAGE = 5;

function twelveMonthsAgo(now: Date) {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString();
}

/** Apps the user maintains, and runs per month over the last year (all users) for the first few. */
function useDashboardApps() {
    const { sub } = useDashboardProjects();
    const { data, isLoading } = useQuery(appQueries.byUserId(sub));
    const apps = useMemo(() => (data?.apps ?? []).filter((app) => !app.removed), [data]);
    const usage = useQueries({
        queries: apps.slice(0, APPS_WITH_USAGE).map((app) => appQueries.usage(app.github)),
    });
    const now = new Date();
    // one list per app with usage, empty until it loads
    const usageMonths = usage.map((query) =>
        query.data ? fillMonthlyUsage(query.data, twelveMonthsAgo(now), now).slice(-12) : []
    );
    return {
        apps,
        usageMonths,
        isLoading,
        isReady: !isLoading && usage.every((query) => !query.isLoading),
    };
}

export default useDashboardApps;
