import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { groupSubjects } from '../ProjectDashboard.helpers';
import { useRoiStats, useRoiTables, type RoiControls } from './useRoiStats';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axiosInstance.get);

const file = (n = 4) => ({
    measures: ['volume', 'thickness'],
    rois: ['a', 'b', 'c'],
    subjects: Array.from({ length: n }, (_, i) => ({
        subject: `s${i}`,
        session: null,
        dataset_id: `d${i}`,
        // [roi][measure]; roi b is the largest, c the smallest
        values: [
            [0, 2 + i],
            [0, 5 + i],
            [0, 1 + i],
        ],
    })),
});

const controls = (numeric = false): RoiControls => ({
    session: 'first',
    highlightedSubject: null,
    visibleSubjects: (all) => all,
    groupsFor: (subjects) =>
        numeric
            ? groupSubjects(
                  subjects,
                  subjects.filter((s) => s !== 's3').map((s, i) => ({ subject: s, age: 20 + i })),
                  'age'
              )
            : groupSubjects(subjects, null, null),
});

function wrapper() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

const notFound = () => new AxiosError('nf', '404', undefined, undefined, { status: 404 } as AxiosResponse);

describe('useRoiStats', () => {
    beforeEach(() => {
        get.mockReset();
    });

    it('ranks ROIs by median descending', async () => {
        get.mockResolvedValue({ data: file() });
        const { result } = renderHook(() => useRoiStats('p', 'c', 'cortex', 'a', 'thickness', controls()), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.ranked.map((r) => r.roi)).toEqual(['b', 'a', 'c']);
        expect(result.current.ranked[0].median).toBeCloseTo(6.5);
        expect(result.current.ranked[0].hi2).toBeGreaterThan(result.current.ranked[0].hi1 as number);
    });

    it('gives x to numeric-split points and drops subjects missing the column', async () => {
        get.mockResolvedValue({ data: file() });
        const { result } = renderHook(() => useRoiStats('p', 'c', 'cortex', 'a', 'thickness', controls(true)), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.loading).toBe(false));
        const points = result.current.groups.flatMap((g) => g.points);
        expect(result.current.kind).toBe('numeric');
        expect(points.map((p) => p.subject).sort()).toEqual(['s0', 's1', 's2']);
        expect(points.every((p) => typeof p.x === 'number')).toBe(true);
    });

    it('indexes by name and gives empty results for a missing measure or ROI', async () => {
        get.mockResolvedValue({ data: file() });
        const { result } = renderHook(
            () => ({
                noMeasure: useRoiStats('p', 'c', 'cortex', 'a', 'nope', controls()),
                noRoi: useRoiStats('p', 'c', 'cortex', 'zzz', 'thickness', controls()),
                ok: useRoiStats('p', 'c', 'cortex', 'b', 'thickness', controls()),
            }),
            { wrapper: wrapper() }
        );
        await waitFor(() => expect(result.current.ok.loading).toBe(false));
        expect(result.current.noMeasure.groups[0].points).toEqual([]);
        expect(result.current.noMeasure.ranked).toEqual([]);
        expect(result.current.noRoi.groups[0].points).toEqual([]);
        expect(result.current.ok.groups[0].points.map((p) => p.value)).toEqual([5, 6, 7, 8]);
    });
});

describe('useRoiTables', () => {
    beforeEach(() => {
        get.mockReset();
    });

    it('skips tables that 404 and keeps probe order', async () => {
        get.mockImplementation((url: string) => {
            if (String(url).endsWith('/subcortical.json') || String(url).endsWith('/lh.cortex.json'))
                return Promise.resolve({ data: file() });
            return Promise.reject(notFound());
        });
        const { result } = renderHook(() => useRoiTables('p', 'c'), { wrapper: wrapper() });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.tables).toEqual(['subcortical', 'lh.cortex']);
        expect(result.current.error).toBe(false);
    });

    it('uses the summary table list without probing', () => {
        const { result } = renderHook(() => useRoiTables('p', 'c', ['cortex', 'odd']), { wrapper: wrapper() });
        expect(result.current).toEqual({ tables: ['cortex', 'odd'], loading: false, error: false });
        expect(get).not.toHaveBeenCalled();
    });
});
