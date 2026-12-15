import { fillMonthlyUsage } from '@/domains/app/App.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { appRunsByMonth } from '@/domains/task/TaskRuns.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';

// usage (runs per month) is loaded for the apps the card lists
export const APPS_WITH_USAGE = 5;

export interface DashboardAppRow {
    key: string;
    appId: string | undefined;
    name: string;
    months: number[];
    count: number | undefined;
    successRate: number | null | undefined;
}

function twelveMonthsAgo(now: Date) {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString();
}

/**
 * Apps the user maintains, and runs per month over the last year (all users) for the first few. With a project
 * scope: the apps that ran in that project, with its runs per month, run count and success rate.
 */
function useDashboardApps(userId: string | undefined, scope?: DashboardScope) {
    const { sub } = useDashboardProjects(userId, scope);
    const { data, isLoading } = useQuery({ ...appQueries.byUserId(sub), enabled: !scope && !!sub });
    const scopedProject = scope?.project;
    const now = useMemo(() => new Date(), []);

    const groupIds = sub && typeof scopedProject?.group_id === 'number' ? [scopedProject.group_id] : [];
    const projectTasks = useQuery({
        ...taskQueries.history(groupIds, twelveMonthsAgo(now)),
        enabled: groupIds.length > 0,
    });
    const projectAppRuns = useMemo(
        () => (scopedProject ? appRunsByMonth(projectTasks.data ?? [], now) : []),
        [scopedProject, projectTasks.data, now]
    );
    const services = useMemo(() => projectAppRuns.map((app) => app.service), [projectAppRuns]);
    const projectAppRecords = useQuery(appQueries.byGithubServices.services(services));

    const apps = useMemo(
        () => (scopedProject ? [] : (data?.apps ?? []).filter((app) => !app.removed)),
        [scopedProject, data]
    );
    const usage = useQueries({
        queries: apps.slice(0, APPS_WITH_USAGE).map((app) => appQueries.usage(app.github)),
    });
    // one list per app with usage, empty until it loads
    const usageMonths = usage.map((query) =>
        query.data ? fillMonthlyUsage(query.data, twelveMonthsAgo(now), now).slice(-12) : []
    );

    const rows: DashboardAppRow[] = scopedProject
        ? projectAppRuns.map((appRuns) => {
              const app = projectAppRecords.data?.find(
                  (record) => record.github === appRuns.service && !record.removed
              );
              return {
                  key: appRuns.service,
                  appId: app?._id,
                  name: app?.name ?? appRuns.service.split('/').pop() ?? appRuns.service,
                  months: appRuns.months,
                  count: appRuns.finished + appRuns.failed,
                  successRate: appRuns.successRate,
              };
          })
        : apps.map((app, index) => ({
              key: app._id ?? app.name,
              appId: app._id,
              name: app.name,
              months: (usageMonths[index] ?? []).map((month) => month.runs),
              count: app.stats?.users,
              successRate: app.stats?.success_rate,
          }));

    return {
        apps,
        usageMonths,
        rows,
        // scoped rows wait for the app records too, or they would show the repo name before the app's own
        isLoading: scopedProject ? projectTasks.isLoading || projectAppRecords.isLoading : isLoading,
        isReady: scopedProject
            ? !projectTasks.isLoading && !projectAppRecords.isLoading
            : !isLoading && usage.every((query) => !query.isLoading),
    };
}

export default useDashboardApps;
