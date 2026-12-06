import { fillMonthlyUsage } from '@/features/Apps/AppPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { projectApps } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from './useDashboardProjects';

// usage (runs per month) is loaded for the apps the card lists
export const APPS_WITH_USAGE = 5;

function twelveMonthsAgo(now: Date) {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString();
}

/**
 * Apps the user maintains, and runs per month over the last year (all users) for the first few. With a `scope`,
 * the apps run in that project instead (from the project record), most runs first, with `projectRuns` per app.
 */
function useDashboardApps(scope?: DashboardScope) {
    const { sub } = useDashboardProjects(scope);
    const { data, isLoading } = useQuery({ ...appQueries.byUserId(sub), enabled: !scope && !!sub });
    const scopedProject = scope?.project;
    const used = useMemo(() => (scopedProject ? projectApps(scopedProject) : null), [scopedProject]);
    const apps = useMemo(
        () => (used ? used.map(({ app }) => app) : (data?.apps ?? []).filter((app) => !app.removed)),
        [used, data]
    );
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
        projectRuns: used?.map(({ runs }) => runs),
        usageMonths,
        isLoading: scopedProject ? false : isLoading,
        isReady: (!!scopedProject || !isLoading) && usage.every((query) => !query.isLoading),
    };
}

export default useDashboardApps;
