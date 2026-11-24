import { AMARETTI_UNBOUNDED_LIMIT, taskQueries } from '@/hooks/taskQueries';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { FailureGroup, MonthlyRuns, WindowSummary, monthlyRuns, recentFailures, windowSummary } from '../Hub.helpers';
import useDashboardProjects from './useDashboardProjects';

const MS_PER_DAY = 86_400_000;

interface CachedRuns {
    months: MonthlyRuns[];
    last30: WindowSummary;
    failures: FailureGroup[];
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

function writeCache(key: string, value: CachedRuns) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // storage full or unavailable: the dashboard still works, just without the instant first paint
    }
}

/**
 * The user's runs across their projects. `recent` loads 60 days (last 30 vs the 30 before, and last week's
 * failures) and is quick; `year` loads 12 months for the monthly chart only.
 */
function useDashboardRuns(span: 'recent' | 'year') {
    const { sub, projects, isLoading: projectsLoading } = useDashboardProjects();
    const cacheKey = `brainlife:dashboard-runs:${sub}:${span}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once per user / span
    const cached = useMemo(() => (sub ? readCache(cacheKey) : undefined), [cacheKey]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one "now" per mount keeps the query key stable
    const now = useMemo(() => new Date(), []);
    const groupIds = useMemo(
        () => projects.map((project) => project.group_id).filter((id): id is number => typeof id === 'number'),
        [projects]
    );
    const since = useMemo(
        () =>
            span === 'year'
                ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString()
                : new Date(now.valueOf() - 60 * MS_PER_DAY).toISOString(),
        [now, span]
    );
    const { data: tasks = [], isLoading, isError } = useQuery(taskQueries.history(groupIds, since));

    const months = useMemo(() => (span === 'year' ? monthlyRuns(tasks, now) : []), [tasks, now, span]);
    const last30 = useMemo(() => windowSummary(tasks, now, 30), [tasks, now]);
    const failures = useMemo(() => recentFailures(tasks, now, 7), [tasks, now]);

    const fresh = !isLoading && !isError && groupIds.length > 0;
    useEffect(() => {
        if (fresh && sub) writeCache(cacheKey, { months, last30, failures });
    }, [fresh, sub, cacheKey, months, last30, failures]);

    const useCached = !fresh && !!cached;
    return {
        months: useCached ? cached.months : months,
        last30: useCached ? cached.last30 : last30,
        failures: useCached ? cached.failures : failures,
        isLoading: useCached ? false : projectsLoading || isLoading,
        isRefreshing: useCached && isLoading,
        isError,
        // amaretti stops at the limit, so the oldest part of the window may be undercounted for very busy users
        isCapped: tasks.length >= AMARETTI_UNBOUNDED_LIMIT,
    };
}

export default useDashboardRuns;
