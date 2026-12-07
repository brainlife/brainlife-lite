import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import axiosInstance from '@/axios.config';
import { groupSubjects, NO_TAG_FILTER } from '../ProjectDashboard.helpers';
import { deriveRoiStats, roiEffects, useRoiStats, useRoiTables, type RoiControls } from './useRoiStats';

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
    tagFilter: NO_TAG_FILTER,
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

describe('roiEffects', () => {
    const subjects = ['s0', 's1', 's2', 's3', 's4', 's5', 's6'];
    // roi a: group B is higher (d > 0); roi b: no difference; s6 is missing and never counted
    const columns = [
        [1, 2, 3, 3, 4, 5, 100],
        [1, 2, 3, 1, 2, 3, 100],
    ];
    const categorical = {
        kind: 'categorical' as const,
        groups: [
            { label: 'A', subjects: ['s0', 's1', 's2'] },
            { label: 'B', subjects: ['s3', 's4', 's5'] },
            { label: 'missing', subjects: ['s6'] },
        ],
    };

    it("Cohen's d between the two largest real groups, largest |d| first", () => {
        const effects = roiEffects(['a', 'b'], columns, subjects, categorical);
        expect(effects.kind).toBe('d');
        expect(effects.names).toEqual(['A', 'B']);
        expect(effects.rows.map((row) => row.roi)).toEqual(['a', 'b']);
        // means 2 and 4, both SD 1: d = 2
        expect(effects.rows[0].value).toBeCloseTo(2, 10);
        expect(effects.rows[0].lo).toBeLessThan(2);
        expect(effects.rows[1].value).toBeCloseTo(0, 10);
    });

    it("Spearman's r against a numeric split column", () => {
        const numeric = {
            kind: 'numeric' as const,
            groups: [{ label: 'all', subjects }],
            numeric: new Map(subjects.slice(0, 6).map((s, i) => [s, 6 - i])),
        };
        const effects = roiEffects(['a', 'b'], columns, subjects, numeric);
        expect(effects.kind).toBe('r');
        expect(effects.rows[0]).toMatchObject({ roi: 'a', lo: null, hi: null });
        expect(effects.rows[0].value).toBeLessThan(-0.9);
    });

    it('nothing to compare without a split or with one real group', () => {
        const none = roiEffects(['a'], columns, subjects, { kind: 'none', groups: [{ label: 'all', subjects }] });
        expect(none).toMatchObject({ kind: 'none', note: 'Pick a split column to compare groups' });
        const single = roiEffects(['a'], columns, subjects, {
            kind: 'categorical',
            groups: [categorical.groups[0], categorical.groups[2]],
        });
        expect(single.kind).toBe('none');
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

describe('deriveRoiStats under Session "All"', () => {
    // twelve subjects with the same value at ses-1; s0 has a far-off ses-2
    const sessions = {
        measures: ['volume'],
        rois: ['a'],
        subjects: [
            ...Array.from({ length: 12 }, (_, i) => ({
                subject: `s${i}`,
                session: 'ses-1',
                dataset_id: `d${i}`,
                values: [[1]],
            })),
            { subject: 's0', session: 'ses-2', dataset_id: 'x', values: [[100]] },
        ],
    };
    const twoGroups = (session: string): RoiControls => ({
        ...controls(),
        session,
        groupsFor: (subjects) =>
            groupSubjects(
                subjects,
                subjects.map((s, i) => ({ subject: s, group: i % 2 ? 'a' : 'b' })),
                'group',
                { categorical: true }
            ),
    });

    it('asks for one session instead of comparing groups', () => {
        const stats = deriveRoiStats(sessions, 'a', 'volume', twoGroups('all'));
        expect(stats.effects).toEqual({
            kind: 'none',
            rows: [],
            names: [],
            note: 'Choose one session to compare groups',
        });
        expect(deriveRoiStats(sessions, 'a', 'volume', twoGroups('first')).effects.note).not.toBe(
            'Choose one session to compare groups'
        );
    });

    it("counts outliers on each subject's first session", () => {
        // with both sessions pooled the ses-2 value of s0 is beyond 3 SD
        expect(deriveRoiStats(sessions, 'a', 'volume', twoGroups('all')).ranked[0].outliers).toBe(0);
        const pooled = { ...sessions, subjects: sessions.subjects.map((r, i) => ({ ...r, subject: `u${i}` })) };
        expect(deriveRoiStats(pooled, 'a', 'volume', twoGroups('first')).ranked[0].outliers).toBe(1);
    });
});
