import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import { groupSubjects } from '../ProjectDashboard.helpers';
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

// s0, s1 -> A; s2, s3 -> B (categorical split on "grp")
const participants = ['A', 'A', 'B', 'B'].map((grp, i) => ({ subject: `s${i}`, grp }));

const controls = (split: boolean): ConnectivityControls => ({
    session: 'first',
    highlightedSubject: null,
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
            const keys = (body as { subjects: string[] }).subjects;
            return Promise.resolve({
                data: keys.includes('s0|ses-1') ? { n: 2, median: [1, 2, null, 4] } : { n: 2, median: [3, 2, 5, null] },
            });
        });
        const { result } = renderHook(() => useConnectivity('p', 'c', 'h', 'count', controls(true), options), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(result.current.difference).not.toBeNull());
        expect(post).toHaveBeenCalledTimes(2);
        const bodies = post.mock.calls.map((c) => (c[1] as { subjects: string[] }).subjects).sort();
        expect(bodies).toEqual([
            ['s0|ses-1', 's1|'],
            ['s2|', 's3|'],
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
        expect((post.mock.calls[0][1] as { subjects: string[] }).subjects).toEqual(['s0|ses-1', 's1|', 's2|']);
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
        expect((post.mock.calls[0][1] as { subjects: string[] }).subjects).toEqual(['s0|ses-1', 's1|']);

        // "All" keeps every subject and session: the full median again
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
        const withGroups = (groups: { label: string; subjects: string[] }[]): ConnectivityControls => ({
            ...controls(false),
            groupsFor: () => ({ kind: 'categorical', groups }),
        });
        // missing is largest, but A and B are the two real groups
        const three = withGroups([
            { label: 'missing', subjects: ['s0', 's1'] },
            { label: 'A', subjects: ['s2'] },
            { label: 'B', subjects: ['s3'] },
        ]);
        const r1 = renderHook(() => useConnectivity('p', 'c', 'h', 'count', three, options), { wrapper: wrapper() });
        await waitFor(() => expect(r1.result.current.difference).not.toBeNull());
        expect(r1.result.current.differenceNames).toEqual(['A', 'B']);
        const bodies = post.mock.calls.map((c) => (c[1] as { subjects: string[] }).subjects).sort();
        expect(bodies).toEqual([['s2|'], ['s3|']]);

        // one real group + missing: plain median
        post.mockClear();
        const one = withGroups([
            { label: 'A', subjects: ['s0', 's1'] },
            { label: 'missing', subjects: ['s2', 's3'] },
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
        // diagonal 9s are ignored; -5 at (0, 2) is the strongest off-diagonal value
        const matrix = [9, 1, -5, 1, 9, 2, -5, 2, 9];
        expect(strongestEdge(matrix, 3)).toEqual({ i: 0, j: 2 });
        expect(strongestEdge([NaN, NaN, NaN, NaN], 2)).toBeNull();
        expect(strongestEdge([], 0)).toBeNull();
    });
});
