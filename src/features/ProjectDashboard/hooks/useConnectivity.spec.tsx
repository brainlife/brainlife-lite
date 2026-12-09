import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import { groupSubjects, NO_TAG_FILTER, subjectSessionKey, type SubjectGroup } from '../ProjectDashboard.helpers';
import {
    differenceMatrix,
    matrixSegment,
    nodeStrength,
    strongestEdge,
    useConnectivity,
    useConnectivityEdge,
    type ConnectivityControls,
} from './useConnectivity';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
const get = vi.mocked(axiosInstance.get);
const post = vi.mocked(axiosInstance.post);

const subjects = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ subject: `s${i}`, session: i === 0 ? 'ses-1' : null, dataset_id: `d${i}` }));

const meta = (n: number) => ({
    labels: ['L1', 'L2'],
    matrices: ['count'],
    files: {},
    medianFiles: {},
    subjects: subjects(n),
});

const participants = ['A', 'A', 'B', 'B'].map((grp, i) => ({ subject: `s${i}`, grp }));

const controls = (split: boolean): ConnectivityControls => ({
    session: 'first',
    tagFilter: NO_TAG_FILTER,
    visibleSubjects: (all) => all,
    groupsFor: (subs) =>
        split ? groupSubjects(subs, participants, 'grp', { categorical: true }) : groupSubjects(subs, null, null),
});

function wrapper() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

const options = { difference: true };

describe('useConnectivity', () => {
    beforeEach(() => {
        get.mockReset();
        post.mockReset();
    });

    it('two groups: one median request per group, difference = B - A', async () => {
        get.mockResolvedValue({ data: meta(4) });
        post.mockImplementation((_url: string, body: unknown) => {
            const keys = (body as { datasets: string[] }).datasets;
            return Promise.resolve({
                data: keys.includes('d0') ? { n: 2, median: [1, 2, null, 4] } : { n: 2, median: [3, 2, 5, null] },
            });
        });
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', controls(true), options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.difference).not.toBeNull());
        expect(post).toHaveBeenCalledTimes(2);
        const bodies = post.mock.calls.map((c) => (c[1] as { datasets: string[] }).datasets).sort();
        expect(bodies).toEqual([
            ['d0', 'd1'],
            ['d2', 'd3'],
        ]);
        expect(result.current.differenceMode).toBe(true);
        expect(result.current.differenceNames).toEqual(['A', 'B']);
        expect(result.current.difference).toEqual([2, 0, NaN, NaN]);
        expect(result.current.median).toBeNull();
    });

    it('no split: reads the precomputed full median, no POST', async () => {
        get.mockImplementation((url: string) =>
            Promise.resolve({
                data: String(url).endsWith('/median') ? new Float32Array([1, NaN, 3, 4]).buffer : meta(4),
            })
        );
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'a/b', controls(false), options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.median).not.toBeNull());
        expect(post).not.toHaveBeenCalled();
        expect(result.current.median).toEqual([1, NaN, 3, 4]);
        expect(result.current.n).toBe(2);
        expect(result.current.difference).toBeNull();
        expect(String(get.mock.calls.find((c) => String(c[0]).endsWith('/median'))?.[0])).toContain('/a__b/median');
    });

    it('several runs per subject: no tag filter reads the full median; a tag filter asks for its runs', async () => {
        const runs = {
            ...meta(2),
            subjects: [
                { subject: 's0', session: null, dataset_id: 'old', tags: ['final'], date: '2022-01-01' },
                { subject: 's0', session: null, dataset_id: 'new', tags: ['test'], date: '2022-02-01' },
                { subject: 's1', session: null, dataset_id: 'd1', tags: ['final'], date: '2022-01-01' },
            ],
        };
        get.mockImplementation((url: string) =>
            Promise.resolve({ data: String(url).endsWith('/median') ? new ArrayBuffer(16) : runs })
        );
        post.mockResolvedValue({ data: { n: 2, median: [1, 2, 3, 4] } });
        const plain = renderHook(() => useConnectivity('p', 'c', 'h', 'count', controls(false), options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(plain.result.current.median).not.toBeNull());
        expect(post).not.toHaveBeenCalled();
        expect(plain.result.current.multipleRuns).toBe(1);

        const tagged: ConnectivityControls = { ...controls(false), tagFilter: { require: ['final'], exclude: [] } };
        const filtered = renderHook(() => useConnectivity('p', 'c', 'h', 'count', tagged, options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(filtered.result.current.median).toEqual([1, 2, 3, 4]));
        expect((post.mock.calls[0][1] as { datasets: string[] }).datasets).toEqual(['d1', 'old']);
        expect(filtered.result.current.multipleRuns).toBe(0);
    });

    it('mixed rows with and without a dataset id: sends only subject|session keys', async () => {
        const mixed = {
            ...meta(2),
            subjects: [
                { subject: 's0', session: 'ses-1', dataset_id: 'd0' },
                { subject: 's1', session: null },
                { subject: 's2', session: null, dataset_id: 'd2' },
            ],
        };
        get.mockResolvedValue({ data: mixed });
        post.mockResolvedValue({ data: { n: 2, median: [1, 2, 3, 4] } });
        const filtered: ConnectivityControls = { ...controls(false), visibleSubjects: () => ['s0', 's1'] };
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', filtered, options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(post).toHaveBeenCalled());
        expect(result.current.tooLarge).toBe(false);
        const body = post.mock.calls[0][1] as Record<string, string[]>;
        expect(Object.values(body).flat().sort()).toEqual(
            [subjectSessionKey('s0', 'ses-1'), subjectSessionKey('s1', null)].sort()
        );
    });

    it('a filter: asks for the median of the visible subjects instead of the full median', async () => {
        get.mockResolvedValue({ data: meta(4) });
        post.mockResolvedValue({ data: { n: 2, median: [5, 6, 7, 8] } });
        const filtered: ConnectivityControls = {
            ...controls(false),
            visibleSubjects: (all) => all.filter((s) => s !== 's3'),
        };
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', filtered, options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.median).not.toBeNull());
        expect(result.current.median).toEqual([5, 6, 7, 8]);
        expect(post).toHaveBeenCalledTimes(1);
        expect((post.mock.calls[0][1] as { datasets: string[] }).datasets).toEqual(['d0', 'd1', 'd2']);
        expect(get.mock.calls.some((c) => String(c[0]).endsWith('/median'))).toBe(false);
    });

    it('a session choice that drops repeated sessions asks for the median of the picked ones', async () => {
        const twoSessions = {
            ...meta(2),
            subjects: [...subjects(2), { subject: 's0', session: 'ses-2', dataset_id: 'x' }],
        };
        get.mockResolvedValue({ data: twoSessions });
        post.mockResolvedValue({ data: { n: 2, median: [1, 1, 1, 1] } });
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', controls(false), options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.median).not.toBeNull());
        expect((post.mock.calls[0][1] as { datasets: string[] }).datasets).toEqual(['d0', 'd1']);

        post.mockClear();
        get.mockImplementation((url: string) =>
            Promise.resolve({
                data: String(url).endsWith('/median') ? new Float32Array([2, 2, 2, 2]).buffer : twoSessions,
            })
        );
        const all = renderHook(
            () => useConnectivity('p', 'c', 'h', 'count', { ...controls(false), session: 'all' }, options),
            { wrapper: wrapper() }
        );
        await waitFor(() => expect(all.result.current.median).toEqual([2, 2, 2, 2]));
        expect(post).not.toHaveBeenCalled();
    });

    it('more than 2000 visible subjects for a filtered median: no POST, flagged', async () => {
        get.mockResolvedValue({ data: meta(2100) });
        const filtered: ConnectivityControls = { ...controls(false), visibleSubjects: (all) => all.slice(1) };
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', filtered, options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.tooLarge).toBe(true));
        expect(result.current.differenceMode).toBe(false);
        expect(post).not.toHaveBeenCalled();
    });

    it('a group over 2000 subjects: no POST, flagged', async () => {
        get.mockResolvedValue({ data: meta(2100) });
        const big: ConnectivityControls = {
            ...controls(false),
            groupsFor: (subs) => ({
                kind: 'categorical',
                groups: [
                    { label: 'A', subjects: subs.slice(0, 2050) },
                    { label: 'B', subjects: subs.slice(2050) },
                ],
            }),
        };
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', big, options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.tooLarge).toBe(true));
        expect(result.current.difference).toBeNull();
        expect(post).not.toHaveBeenCalled();
    });

    it('difference ignores missing/other groups; fewer than 2 real groups uses the plain median', async () => {
        get.mockImplementation((url: string) =>
            Promise.resolve({
                data: String(url).endsWith('/median') ? new Float32Array([1, 2, 3, 4]).buffer : meta(4),
            })
        );
        post.mockResolvedValue({ data: { n: 1, median: [1, 1, 1, 1] } });
        const withGroups = (groups: SubjectGroup[]): ConnectivityControls => ({
            ...controls(false),
            groupsFor: () => ({ kind: 'categorical', groups }),
        });
        const three = withGroups([
            { label: 'missing', kind: 'missing', subjects: ['s0', 's1'] },
            { label: 'A', subjects: ['s2'] },
            { label: 'B', subjects: ['s3'] },
        ]);
        const r1 = renderHook(() => useConnectivity('p', 'c', 'h', 'count', three, options), { wrapper: wrapper() });
        await waitFor(() => expect(r1.result.current.difference).not.toBeNull());
        expect(r1.result.current.differenceNames).toEqual(['A', 'B']);
        const bodies = post.mock.calls.map((c) => (c[1] as { datasets: string[] }).datasets).sort();
        expect(bodies).toEqual([['d2'], ['d3']]);

        post.mockClear();
        const one = withGroups([
            { label: 'A', subjects: ['s0', 's1'] },
            { label: 'missing', kind: 'missing', subjects: ['s2', 's3'] },
        ]);
        const r2 = renderHook(() => useConnectivity('p', 'c', 'h', 'count', one, options), { wrapper: wrapper() });
        await waitFor(() => expect(r2.result.current.median).not.toBeNull());
        expect(r2.result.current.differenceMode).toBe(false);
        expect(post).not.toHaveBeenCalled();
    });

    it('the median switch shows the plain median even with two groups', async () => {
        get.mockResolvedValue({ data: meta(4) });
        const { result } = renderHook(
            () => useConnectivity('p', 'c', 'h', 'count', controls(true), { difference: false }),
            { wrapper: wrapper() }
        );
        await waitFor(() => expect(result.current.median).not.toBeNull());
        expect(result.current.differenceMode).toBe(false);
        expect(result.current.differenceAvailable).toBe(true);
        expect(post).not.toHaveBeenCalled();
    });

    it('an edge groups values per subject and drops missing ones', async () => {
        get.mockImplementation((url: string) =>
            Promise.resolve({
                data: String(url).endsWith('/edge')
                    ? {
                          subjects: [
                              { subject: 's0', session: 'ses-1', value: 1 },
                              { subject: 's1', session: null, value: null },
                              { subject: 's2', session: null, value: 3 },
                          ],
                      }
                    : meta(4),
            })
        );
        const { result } = renderHook(
            () => useConnectivityEdge('p', 'c', 'h', 'count', controls(true), { i: 0, j: 1 }),
            { wrapper: wrapper() }
        );
        await waitFor(() => expect(result.current.edge.points.length).toBeGreaterThan(0));
        expect(result.current.edge.points).toEqual([
            { subject: 's0', value: 1, group: 'A' },
            { subject: 's2', value: 3, group: 'B' },
        ]);
    });
});

describe('connectivity helpers', () => {
    it('matrixSegment replaces slashes with __', () => {
        expect(matrixSegment('a/b/c')).toBe('a__b__c');
        expect(matrixSegment('count')).toBe('count');
    });

    it('differenceMatrix is B minus A', () => {
        expect(differenceMatrix([1, 2], [4, 1])).toEqual([3, -1]);
    });

    it('nodeStrength sums rows and ignores NaN', () => {
        expect(nodeStrength([1, NaN, 2, 3], 2)).toEqual([1, 5]);
    });

    it('strongestEdge picks the off-diagonal cell with the largest |value|', () => {
        const matrix = [9, 1, -5, 1, 9, 2, -5, 2, 9];
        expect(strongestEdge(matrix, 3)).toEqual({ i: 0, j: 2 });
        expect(strongestEdge([NaN, NaN, NaN, NaN], 2)).toBeNull();
        expect(strongestEdge([], 0)).toBeNull();
    });
});
