import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Batch, engineApi } from '@/domains/validation/validationEngine';
import { useTeamDistributions } from './useTeamDistributions';

vi.mock('@/domains/validation/validationEngine', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/domains/validation/validationEngine')>();
    return { ...actual, engineApi: { distributions: vi.fn() } };
});

const distributions = vi.mocked(engineApi.distributions);
const team = (id: string) => ({ id, team: id }) as Batch;
const rows = ['a', 'b', 'c', 'd', 'e'].map(team);

function setup(props: Partial<Parameters<typeof useTeamDistributions>[0]> = {}) {
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
    );
    return renderHook((hookProps: Parameters<typeof useTeamDistributions>[0]) => useTeamDistributions(hookProps), {
        wrapper,
        initialProps: { rows, selected: [], comparisonKey: 'k', pageSize: 2, userId: 'u', ...props },
    });
}

beforeEach(() => {
    vi.clearAllMocks();
    distributions.mockResolvedValue({ comparisonKey: 'k', rows: [] });
});

describe('useTeamDistributions', () => {
    it('pages the teams and requests distributions for the visible page only', async () => {
        const { result } = setup();
        expect(result.current.pages).toBe(3);
        expect(result.current.visible.map((row) => row.id)).toEqual(['a', 'b']);
        await waitFor(() => expect(distributions).toHaveBeenCalledWith('k', ['a', 'b'], expect.anything()));
        act(() => result.current.setPage(3));
        expect(result.current.visible.map((row) => row.id)).toEqual(['e']);
        await waitFor(() => expect(distributions).toHaveBeenLastCalledWith('k', ['e'], expect.anything()));
    });

    it('clamps a page beyond the last one', () => {
        const { result } = setup();
        act(() => result.current.setPage(9));
        expect(result.current.currentPage).toBe(3);
    });

    it('only uses the pinned teams when asked and at least one is pinned', () => {
        const { result, rerender } = setup({ selected: [rows[3]] });
        act(() => result.current.setPinnedOnly(true));
        expect(result.current.source.map((row) => row.id)).toEqual(['d']);
        rerender({ rows, selected: [], comparisonKey: 'k', pageSize: 2, userId: 'u' });
        expect(result.current.source).toHaveLength(5);
    });

    it('returns to the first page when the teams or the page size change', () => {
        const { result, rerender } = setup();
        act(() => result.current.setPage(2));
        expect(result.current.currentPage).toBe(2);
        rerender({ rows: rows.slice(0, 4), selected: [], comparisonKey: 'k', pageSize: 2, userId: 'u' });
        expect(result.current.currentPage).toBe(1);
        act(() => result.current.setPage(2));
        rerender({ rows: rows.slice(0, 4), selected: [], comparisonKey: 'k', pageSize: 3, userId: 'u' });
        expect(result.current.currentPage).toBe(1);
    });

    it('does not request the old page number for a new list of teams', async () => {
        const { result, rerender } = setup();
        act(() => result.current.setPage(2));
        await waitFor(() => expect(distributions).toHaveBeenLastCalledWith('k', ['c', 'd'], expect.anything()));
        distributions.mockClear();
        rerender({ rows: [...rows].reverse(), selected: [], comparisonKey: 'k', pageSize: 2, userId: 'u' });
        await waitFor(() => expect(distributions).toHaveBeenCalledWith('k', ['e', 'd'], expect.anything()));
        expect(distributions).not.toHaveBeenCalledWith('k', ['c', 'b'], expect.anything());
    });

    it('has one page and starts on it when there are no teams', () => {
        const { result } = setup({ rows: [] });
        expect(result.current.pages).toBe(1);
        expect(result.current.currentPage).toBe(1);
    });

    it('shows every team until pinned only is switched on, even with pins present', () => {
        const { result } = setup({ selected: [rows[3]] });
        expect(result.current.pinnedOnly).toBe(false);
        expect(result.current.source.map((row) => row.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
        act(() => result.current.setPinnedOnly(true));
        expect(result.current.source.map((row) => row.id)).toEqual(['d']);
    });

    it('does not request anything without a comparison key', () => {
        setup({ comparisonKey: '' });
        expect(distributions).not.toHaveBeenCalled();
    });
});
