import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useDashboardWorkbook from './useDashboardWorkbook';

const ready = { isLoading: false, isReady: true };
const state = vi.hoisted(() => ({
    projects: { projects: [] as unknown[], isLoading: false },
    recent: {} as Record<string, unknown>,
    year: {} as Record<string, unknown>,
}));
const downloadFile = vi.hoisted(() => vi.fn());
const enqueueSnackbar = vi.hoisted(() => vi.fn());
const toXlsx = vi.hoisted(() => vi.fn(async () => new Uint8Array([1])));

vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => state.projects }));
vi.mock('@/domains/task/useDashboardRuns', () => ({
    default: (span: string) => (span === 'recent' ? state.recent : state.year),
}));
vi.mock('./useDashboardPublications', () => ({ default: () => ({ publications: [], ...ready }) }));
vi.mock('./useDashboardAttention', () => ({ default: () => ({ items: [], ...ready }) }));
vi.mock('@/domains/datatype/useDashboardDatatypes', () => ({
    default: () => ({ totals: [], nameOf: (id: string) => id, ...ready }),
}));
vi.mock('@/domains/resource/useDashboardResources', () => ({
    default: () => ({ totals: [], resourcesById: new Map(), ...ready }),
}));
vi.mock('@/domains/task/useDashboardLatestRuns', () => ({ default: () => ({ latest: [], ...ready }) }));
vi.mock('@/domains/resource/useDashboardManagedResources', () => ({ default: () => ({ resources: [], ...ready }) }));
vi.mock('@/domains/app/useDashboardApps', () => ({ default: () => ({ apps: [], usageMonths: [], ...ready }) }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/lib/downloadFile', () => ({ downloadFile }));
vi.mock('@/lib/xlsx.helpers', () => ({ toXlsx }));

const emptyRuns = {
    months: [],
    last30: { finished: 0, failed: 0, computeHours: 0, previousRuns: 0, previousComputeHours: 0 },
    failures: [],
};

beforeEach(() => {
    state.projects = { projects: [], isLoading: false };
    state.recent = { ...emptyRuns, isReady: true };
    state.year = { ...emptyRuns, isReady: true };
});
afterEach(() => vi.clearAllMocks());

describe('useDashboardWorkbook', () => {
    it('is ready for a user with no projects, and downloads one sheet per panel', async () => {
        const { result } = renderHook(() => useDashboardWorkbook('viewer'));
        expect(result.current.isReady).toBe(true);
        await act(() => result.current.download());
        const sheets = (toXlsx.mock.calls[0] as unknown as [{ name: string }[]])[0];
        expect(sheets.map((sheet) => sheet.name)).toEqual([
            'Summary',
            'Runs per month',
            'Needs attention',
            'Projects',
            'Latest runs',
            'Data by datatype',
            'Compute by resource',
            'Apps you maintain',
            'Resources you manage',
        ]);
        expect(downloadFile).toHaveBeenCalledWith(
            expect.stringMatching(/^brainlife-dashboard-\d{4}-\d{2}-\d{2}\.xlsx$/),
            new Uint8Array([1]),
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
    });

    it('reports a failed spreadsheet build instead of rejecting', async () => {
        toXlsx.mockRejectedValueOnce(new Error('xlsx failed'));
        const { result } = renderHook(() => useDashboardWorkbook('viewer'));

        await act(() => result.current.download());

        expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to download the dashboard data', { variant: 'error' });
        expect(downloadFile).not.toHaveBeenCalled();
    });

    it('waits while projects load, or while runs come from the cache and are refreshing', () => {
        state.projects = { projects: [], isLoading: true };
        expect(renderHook(() => useDashboardWorkbook('viewer')).result.current.isReady).toBe(false);
        state.projects = { projects: [], isLoading: false };
        state.recent = { ...emptyRuns, isLoading: false, isRefreshing: true, isReady: false };
        expect(renderHook(() => useDashboardWorkbook('viewer')).result.current.isReady).toBe(false);
    });
});
