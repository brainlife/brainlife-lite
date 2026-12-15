import { appQueries } from '@/domains/app/appQueries';
import { AMARETTI_UNBOUNDED_LIMIT, taskQueries } from '@/domains/task/taskQueries';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import {
    FailureGroup,
    LatestRun,
    MonthlyRuns,
    ResourceRuns,
    WindowSummary,
    bidsAppRuns,
    monthlyRuns,
    monthlyRunsWithSaved,
    recentFailures,
    latestRuns,
    runsByResource,
    windowSummary,
} from '@/domains/task/TaskRuns.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';

const MS_PER_DAY = 86_400_000;

interface CachedRuns {
    months: MonthlyRuns[];
    last30: WindowSummary;
    failures: FailureGroup[];
    latest?: LatestRun[]; // missing from caches written before it was added
    resourceRuns?: ResourceRuns[];
    bidsAppRunCount?: number;
}

// Per-user summaries (not raw tasks, which can be several MB) so a revisit renders at once while the query refreshes.
function readCache(key: string): CachedRuns | undefined {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as CachedRuns) : undefined;
    } catch {
        return undefined;
    }
}

// one summary per visited project page would otherwise pile up in storage for good
export const PROJECT_CACHES_KEPT = 20;
const PROJECT_CACHE_INDEX = 'brainlife:dashboard-runs:projects';

function rememberProjectCache(key: string) {
    const raw = localStorage.getItem(PROJECT_CACHE_INDEX);
    const previousKeys = (raw ? (JSON.parse(raw) as string[]) : []).filter((previousKey) => previousKey !== key);
    const keptKeys = [key, ...previousKeys].slice(0, PROJECT_CACHES_KEPT);
    previousKeys.slice(PROJECT_CACHES_KEPT - 1).forEach((evictedKey) => localStorage.removeItem(evictedKey));
    localStorage.setItem(PROJECT_CACHE_INDEX, JSON.stringify(keptKeys));
}

function writeCache(key: string, value: CachedRuns, projectScoped: boolean) {
    try {
        if (projectScoped) rememberProjectCache(key);
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage full or unavailable: the dashboard still works, just without the instant first paint
    }
}

/**
 * The user's runs across their projects. `recent` loads 60 days (last 30 vs the 30 before, and last week's
 * failures) and is quick. `year` adds the monthly chart: amaretti's weekly counts (GET /task/monthly) plus the
 * 60 days of runs for what ended since, or 12 months of runs where the weekly counts aren't available. With a
 * project scope, the same for that one project, cached apart from the Hub's summary.
 */
function useDashboardRuns(span: 'recent' | 'year', userId: string | undefined, scope?: DashboardScope) {
    const { sub, projects, isLoading: projectsLoading } = useDashboardProjects(userId, scope);
    const scopeKey = scope ? `:project:${scope.project._id}` : '';
    const cacheKey = `brainlife:dashboard-runs:${sub}:${span}${scopeKey}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once per user / span
    const cached = useMemo(() => (sub ? readCache(cacheKey) : undefined), [cacheKey]);
    const now = useMemo(() => new Date(), []);
    // amaretti only answers signed-in users: a signed-out viewer of a project page asks for nothing
    const projectScoped = !!scope;
    const groupIds = useMemo(
        () =>
            projectScoped && !sub
                ? []
                : projects.map((project) => project.group_id).filter((id): id is number => typeof id === 'number'),
        [projects, projectScoped, sub]
    );
    // whole UTC days, so every card on the page shares one 60-day query
    const recentSince = useMemo(
        () =>
            new Date(
                Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 60 * MS_PER_DAY
            ).toISOString(),
        [now]
    );
    const monthly = useQuery({ ...taskQueries.monthly(groupIds), enabled: span === 'year' && groupIds.length > 0 });
    // weekly counts older than the 60 days would leave a gap, so they only count when computed since then
    const saved =
        span === 'year' && monthly.data?.computed_date && monthly.data.computed_date >= recentSince
            ? monthly.data
            : undefined;
    const since =
        span === 'year' && !saved
            ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString()
            : recentSince;
    const {
        data: tasks = [],
        isLoading: tasksLoading,
        isError,
    } = useQuery({
        ...taskQueries.history(groupIds, since),
        enabled: groupIds.length > 0 && (span === 'recent' || !monthly.isLoading),
    });
    const isLoading = tasksLoading || (span === 'year' && monthly.isLoading);

    const months = useMemo(() => {
        if (span !== 'year') return [];
        return saved?.computed_date
            ? monthlyRunsWithSaved(saved.rows, saved.computed_date, tasks, now)
            : monthlyRuns(tasks, now);
    }, [tasks, now, span, saved]);
    const last30 = useMemo(() => windowSummary(tasks, now, 30), [tasks, now]);
    const failures = useMemo(() => recentFailures(tasks, now, 7), [tasks, now]);
    const latest = useMemo(() => latestRuns(tasks), [tasks]);
    const resourceRuns = useMemo(() => runsByResource(tasks, now), [tasks, now]);
    // only runs need splitting: a signed-out project viewer or a user with no projects asks for nothing
    const bidsApps = useQuery({ ...appQueries.bidsAppBranches(), enabled: groupIds.length > 0 });
    const bidsAppBranches = useMemo(() => bidsApps.data ?? [], [bidsApps.data]);
    const bidsAppRunCount = useMemo(() => bidsAppRuns(tasks, now, bidsAppBranches, 30), [tasks, now, bidsAppBranches]);

    // with no projects there is nothing to fetch: the empty summary is the fresh one, not an older cached one
    const fresh = !projectsLoading && !isLoading && !isError && !bidsApps.isLoading && !bidsApps.isError;
    useEffect(() => {
        if (fresh && sub)
            writeCache(cacheKey, { months, last30, failures, latest, resourceRuns, bidsAppRunCount }, projectScoped);
    }, [fresh, sub, cacheKey, months, last30, failures, latest, resourceRuns, bidsAppRunCount, projectScoped]);

    const useCached = !fresh && !!cached;
    return {
        months: useCached ? cached.months : months,
        last30: useCached ? cached.last30 : last30,
        failures: useCached ? cached.failures : failures,
        latest: useCached ? cached.latest ?? [] : latest,
        resourceRuns: useCached ? cached.resourceRuns ?? [] : resourceRuns,
        bidsAppRuns: useCached ? cached.bidsAppRunCount ?? 0 : bidsAppRunCount,
        isLoading: useCached ? false : projectsLoading || isLoading,
        isRefreshing: useCached && isLoading,
        // the summary reflects the latest data: not a cached one still being refreshed (a download waits for this)
        isReady: !projectsLoading && !isLoading && !bidsApps.isLoading,
        isError,
        // amaretti stops at the limit, so the oldest part of the window may be undercounted for very busy users
        isCapped: tasks.length >= AMARETTI_UNBOUNDED_LIMIT,
    };
}

export default useDashboardRuns;
