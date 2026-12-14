import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useDashboardRuns, { PROJECT_CACHES_KEPT } from './useDashboardRuns';

const projectsState = vi.hoisted(() => ({
    value: { sub: 'u1', projects: [] as { group_id?: number }[], isLoading: false },
}));
const queryResult = vi.hoisted(() => ({ value: { data: undefined as unknown, isLoading: false, isError: false } }));
const useQuery = vi.hoisted(() => vi.fn());

vi.mock('@/domains/project/useDashboardProjects', () => ({
    default: (_userId: string | undefined, scope?: { project: { group_id?: number } }) =>
        scope ? { sub: projectsState.value.sub, projects: [scope.project], isLoading: false } : projectsState.value,
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery,
}));

const cachedSummary = {
    months: [],
    last30: {
        finished: 7,
        failed: 1,
        successRate: 87.5,
        computeHours: 3,
        previousRuns: 0,
        previousComputeHours: 0,
        dailyRuns: [],
        dailyHours: [],
    },
    failures: [{ service: 'org/app', groupId: 1, count: 1, lastFailed: '2026-11-29T00:00:00Z' }],
};

beforeEach(() => {
    useQuery.mockImplementation(() => queryResult.value);
});
afterEach(() => {
    localStorage.clear();
    useQuery.mockReset();
});

describe('useDashboardRuns readiness', () => {
    it('shows a cached summary while refreshing, but is not ready (a download waits for fresh data)', () => {
        localStorage.setItem('brainlife:dashboard-runs:u1:recent', JSON.stringify(cachedSummary));
        projectsState.value = { sub: 'u1', projects: [{ group_id: 1 }], isLoading: false };
        queryResult.value = { data: undefined, isLoading: true, isError: false };
        const { result } = renderHook(() => useDashboardRuns('recent', 'viewer'));
        expect(result.current.last30.finished).toBe(7);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isRefreshing).toBe(true);
        expect(result.current.isReady).toBe(false);
    });

    it('with no projects, is ready with an empty summary instead of an older cached one', () => {
        localStorage.setItem('brainlife:dashboard-runs:u1:recent', JSON.stringify(cachedSummary));
        projectsState.value = { sub: 'u1', projects: [], isLoading: false };
        // the history query is disabled without projects: not loading, no data
        queryResult.value = { data: undefined, isLoading: false, isError: false };
        const { result } = renderHook(() => useDashboardRuns('recent', 'viewer'));
        expect(result.current.isReady).toBe(true);
        expect(result.current.last30.finished).toBe(0);
        expect(result.current.failures).toEqual([]);
        expect(JSON.parse(localStorage.getItem('brainlife:dashboard-runs:u1:recent')!).failures).toEqual([]);
    });

    it.each([
        ['loading', { data: undefined, isLoading: true, isError: false }, false],
        ['failed', { data: undefined, isLoading: false, isError: true }, true],
    ])('while the BIDS App list is %s, caches no split (ready: %s)', (_state, bidsAppResult, ready) => {
        projectsState.value = { sub: 'u1', projects: [{ group_id: 1 }], isLoading: false };
        useQuery.mockImplementation((options: { queryKey: unknown[] }) =>
            options.queryKey.includes('bids-app-branches')
                ? bidsAppResult
                : { data: [], isLoading: false, isError: false }
        );
        const { result } = renderHook(() => useDashboardRuns('recent', 'viewer'));
        expect(result.current.isReady).toBe(ready);
        expect(localStorage.getItem('brainlife:dashboard-runs:u1:recent')).toBeNull();
    });

    it('two users of the hook on one page (a panel and the download) ask for the same runs', () => {
        projectsState.value = { sub: 'u1', projects: [{ group_id: 1 }, { group_id: 2 }], isLoading: false };
        queryResult.value = { data: [], isLoading: false, isError: false };
        renderHook(() => useDashboardRuns('recent', 'viewer'));
        renderHook(() => useDashboardRuns('recent', 'viewer'));
        const historyKeys = useQuery.mock.calls
            .map(([options]) => JSON.stringify((options as { queryKey: unknown[] }).queryKey))
            .filter((key) => key.includes('"history"'));
        expect(new Set(historyKeys).size).toBe(1);
    });
});

describe('useDashboardRuns with a project scope', () => {
    it("asks for that project's group only and caches it apart from the Hub's summary", () => {
        localStorage.setItem('brainlife:dashboard-runs:u1:recent', JSON.stringify(cachedSummary));
        projectsState.value = { sub: 'u1', projects: [{ group_id: 1 }, { group_id: 2 }], isLoading: true };
        queryResult.value = { data: [], isLoading: false, isError: false };
        const scope = { project: { _id: 'p1', group_id: 42 } } as never;
        const { result } = renderHook(() => useDashboardRuns('recent', 'viewer', scope));
        const historyKeys = useQuery.mock.calls
            .map(([options]) => (options as { queryKey: unknown[] }).queryKey)
            .filter((key) => key.includes('history'));
        expect(historyKeys.every((key) => JSON.stringify(key[2]) === '[42]')).toBe(true);
        expect(result.current.last30.finished).toBe(0);
        expect(result.current.isReady).toBe(true);
        expect(localStorage.getItem('brainlife:dashboard-runs:u1:recent:project:p1')).not.toBeNull();
        expect(JSON.parse(localStorage.getItem('brainlife:dashboard-runs:u1:recent')!).last30.finished).toBe(7);
    });

    it("splits the project's runs into brainlife App and BIDS App runs like the Hub", () => {
        projectsState.value = { sub: 'u1', projects: [], isLoading: false };
        const finishDate = new Date(Date.now() - 86_400_000).toISOString();
        const tasks = [
            { _id: 't1', status: 'finished', service: 'org/bids-app', service_branch: 'v1', finish_date: finishDate },
            { _id: 't2', status: 'finished', service: 'org/app', finish_date: finishDate },
        ];
        useQuery.mockImplementation((options: { queryKey: unknown[] }) => ({
            data: options.queryKey.includes('bids-app-branches') ? ['org/bids-app#v1'] : tasks,
            isLoading: false,
            isError: false,
        }));
        const scope = { project: { _id: 'p1', group_id: 42 } } as never;
        const { result } = renderHook(() => useDashboardRuns('recent', 'viewer', scope));
        expect(result.current.last30.finished).toBe(2);
        expect(result.current.bidsAppRuns).toBe(1);
    });

    it('asks amaretti for nothing when the viewer is signed out', () => {
        projectsState.value = { sub: undefined as unknown as string, projects: [], isLoading: false };
        queryResult.value = { data: undefined, isLoading: false, isError: false };
        const scope = { project: { _id: 'p1', group_id: 42 } } as never;
        renderHook(() => useDashboardRuns('recent', 'viewer', scope));
        const enabled = useQuery.mock.calls.map(([options]) => (options as { enabled?: boolean }).enabled);
        expect(enabled.length).toBeGreaterThan(0);
        expect(enabled.every((flag) => flag === false)).toBe(true);
    });

    it('keeps only the most recently visited projects in storage', () => {
        projectsState.value = { sub: 'u1', projects: [], isLoading: false };
        queryResult.value = { data: [], isLoading: false, isError: false };
        for (let index = 0; index <= PROJECT_CACHES_KEPT; index++) {
            const scope = { project: { _id: `p${index}`, group_id: index } } as never;
            renderHook(() => useDashboardRuns('recent', 'viewer', scope));
        }
        expect(localStorage.getItem('brainlife:dashboard-runs:u1:recent:project:p0')).toBeNull();
        expect(localStorage.getItem('brainlife:dashboard-runs:u1:recent:project:p1')).not.toBeNull();
        expect(
            localStorage.getItem(`brainlife:dashboard-runs:u1:recent:project:p${PROJECT_CACHES_KEPT}`)
        ).not.toBeNull();
    });
});
