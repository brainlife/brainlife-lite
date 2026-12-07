import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import { groupSubjects, NO_TAG_FILTER } from '../ProjectDashboard.helpers';
import { useReports, type ReportsControls } from './useReports';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axiosInstance.get);

const subjects = ['s0', 's1', 's2', 's3', 's4'];
const entry = (subject: string, session: string | null, n = 1) => ({
    subject,
    session,
    dataset_id: `d-${subject}-${session}`,
    date: `2026-01-0${n}`,
    path: `/p/${subject}`,
});
const file = { subjects: [entry('s0', null), entry('s2', null), entry('s4', null)] };

const participants = subjects.map((subject, i) => ({ subject, grp: i % 2 ? 'B' : 'A' }));
const controls = (over: Partial<ReportsControls> = {}): ReportsControls => ({
    session: 'first',
    tagFilter: NO_TAG_FILTER,
    visibleSubjects: (all) => all,
    groupsFor: (subs) => groupSubjects(subs, participants, 'grp', { categorical: true }),
    ...over,
});

function wrapper() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

describe('useReports', () => {
    beforeEach(() => get.mockReset());

    it('one cell per project subject; those without a report are empty', async () => {
        get.mockResolvedValue({ data: file });
        const { result } = renderHook(() => useReports('p', 'c', controls(), subjects), { wrapper: wrapper() });
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.cells.map((c) => c.subject)).toEqual(subjects);
        expect(result.current.cells).toHaveLength(5);
        const empty = result.current.cells.filter((c) => !c.hasReport);
        expect(empty.map((c) => c.subject)).toEqual(['s1', 's3']);
        expect(empty.every((c) => c.datasetId === null && c.date === null)).toBe(true);
        expect(result.current.cells[0]).toMatchObject({ hasReport: true, datasetId: 'd-s0-null', group: 'A' });
        expect(result.current.groups.map((g) => g.group)).toEqual(['A', 'B']);
    });

    it('picks each subject first session (or the chosen one) and honours the filter', async () => {
        get.mockResolvedValue({
            data: { subjects: [entry('s0', 'ses-2', 2), entry('s0', 'ses-1', 1), entry('s1', 'ses-2', 3)] },
        });
        const first = renderHook(() => useReports('p', 'c', controls(), subjects), { wrapper: wrapper() });
        await waitFor(() => expect(first.result.current.loading).toBe(false));
        expect(first.result.current.cells[0].datasetId).toBe('d-s0-ses-1');
        expect(first.result.current.cells[1].datasetId).toBe('d-s1-ses-2');

        const ses2 = renderHook(() => useReports('p', 'c', controls({ session: 'ses-2' }), subjects), {
            wrapper: wrapper(),
        });
        await waitFor(() => expect(ses2.result.current.loading).toBe(false));
        expect(ses2.result.current.cells[0].datasetId).toBe('d-s0-ses-2');

        const filtered = renderHook(
            () => useReports('p', 'c', controls({ visibleSubjects: (all) => all.slice(0, 2) }), subjects),
            { wrapper: wrapper() }
        );
        await waitFor(() => expect(filtered.result.current.loading).toBe(false));
        expect(filtered.result.current.cells).toHaveLength(2);
    });
});
