import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import { groupSubjects, NO_TAG_FILTER } from '../ProjectDashboard.helpers';
import { useTractProfiles, type TractControls } from './useTractProfiles';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axiosInstance.get);

const index = { measures: ['fa', 'md'], tracts: ['t1', 't2'], slugs: { t1: 't1', t2: 't2' } };
const subjectsFile = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
        subject: `s${i}`,
        session: null,
        dataset_id: `d${i}`,
        values: [
            [i, i + 1, i + 2],
            [0, 0, 0],
        ],
    }));

function mockFiles(n: number, nodes = [0, 1, 2]) {
    get.mockImplementation(async (url: string) => {
        if (String(url).endsWith('index.json')) return { data: index };
        const subjects = nodes.length ? subjectsFile(n) : subjectsFile(n).map((s) => ({ ...s, values: [[1], [2]] }));
        return { data: { tract: 't1', measures: index.measures, nodes, subjects } };
    });
}

const controls = (over: Partial<TractControls> & { numeric?: boolean } = {}): TractControls => ({
    session: 'first',
    tagFilter: NO_TAG_FILTER,
    highlightedSubject: null,
    visibleSubjects: (all) => all,
    groupsFor: (subjects) =>
        over.numeric
            ? groupSubjects(
                  subjects,
                  subjects.map((s, i) => ({ subject: s, age: 20 + i })),
                  'age'
              )
            : groupSubjects(subjects, null, null),
    ...over,
});

function run(c: TractControls) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return renderHook(() => useTractProfiles('p', 'c', 't1', 'fa', c), { wrapper });
}

describe('useTractProfiles', () => {
    beforeEach(() => {
        get.mockReset();
    });

    it('summarises 40 subjects in one group without individuals', async () => {
        mockFiles(40);
        const { result } = run(controls());
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.traces).toHaveLength(1);
        expect(result.current.traces[0].subjects).toBeUndefined();
        expect(result.current.traces[0].bands).toHaveLength(3);
        expect(result.current.nodes).toEqual([0, 1, 2]);
    });

    it('includes every subject for 10 subjects', async () => {
        mockFiles(10);
        const { result } = run(controls());
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.traces[0].subjects).toHaveLength(10);
    });

    it('always includes the highlighted subject among 40', async () => {
        mockFiles(40);
        const { result } = run(controls({ highlightedSubject: 's7' }));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.traces[0].subjects?.map((s) => s.subject)).toEqual(['s7']);
    });

    it('gives individuals a value under a numeric split', async () => {
        mockFiles(5);
        const { result } = run(controls({ numeric: true }));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.kind).toBe('numeric');
        expect(result.current.traces[0].subjects?.every((s) => typeof s.value === 'number')).toBe(true);
    });

    it('flags tracts with one value per subject', async () => {
        mockFiles(5, []);
        const { result } = run(controls());
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.singleValue).toBe(true);
    });

    it('returns no values when the tract file lacks the selected measure', async () => {
        mockFiles(5);
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result } = renderHook(() => useTractProfiles('p', 'c', 't1', 'rd', controls()), { wrapper });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.traces[0].subjects?.every((s) => s.values.length === 0)).toBe(true);
        expect(result.current.traces[0].bands.every((b) => b.median === null)).toBe(true);
    });

    it('does not fetch while disabled', async () => {
        mockFiles(5);
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={client}>{children}</QueryClientProvider>
        );
        const { result } = renderHook(() => useTractProfiles('p', 'c', 't1', 'fa', controls(), false), { wrapper });
        await waitFor(() => expect(get).toHaveBeenCalled());
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(get.mock.calls.every(([url]) => String(url).endsWith('index.json'))).toBe(true);
    });

    it('reports a failed file load without throwing', async () => {
        get.mockImplementation(async () => {
            throw new Error('500');
        });
        const { result } = run(controls());
        await waitFor(() => expect(result.current.error).toBe(true));
        expect(result.current.traces).toEqual([]);
    });
});
