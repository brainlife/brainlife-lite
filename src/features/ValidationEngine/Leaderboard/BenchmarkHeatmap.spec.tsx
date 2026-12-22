import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import BenchmarkHeatmap from './BenchmarkHeatmap';
import { useTeamDistributions } from './useTeamDistributions';

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('@/lib/useElementWidth', () => ({ useElementWidth: () => ({ ref: { current: null }, width: 800 }) }));
vi.mock('@/ui/HeatmapTable', () => ({ default: () => <div>Heatmap</div> }));
vi.mock('./useTeamDistributions', () => ({ useTeamDistributions: vi.fn() }));

const team = { id: 'a', team: 'A' } as Batch;
const refetch = vi.fn();
const cases = [{ id: 'image-1', label: 'Image 1' }];
const mockTeams = (source: Batch[], query: object) =>
    vi.mocked(useTeamDistributions).mockReturnValue({
        source,
        visible: source,
        pages: 1,
        currentPage: 1,
        query: { refetch, ...query },
    } as unknown as ReturnType<typeof useTeamDistributions>);
const renderHeatmap = () =>
    render(
        <BenchmarkHeatmap
            rows={[team]}
            selected={[]}
            comparisonKey="k"
            group="raw"
            metric="dice"
            onOpen={() => undefined}
        />
    );
const shownStates = (container: HTMLElement) =>
    [
        screen.queryByText('No eligible teams match these filters.') && 'no teams',
        screen.queryByText(/^Image comparisons are unavailable/) && 'error',
        container.querySelector('.MuiSkeleton-root') && 'loading',
        screen.queryByText(/^Comparable image mapping is unavailable/) && 'no images',
        screen.queryByText('Heatmap') && 'heatmap',
    ].filter(Boolean);

beforeEach(() => vi.clearAllMocks());

describe('BenchmarkHeatmap states', () => {
    it.each([
        ['no teams', [], { isError: true, isPending: true }],
        ['error', [team], { isError: true, isPending: true }],
        ['loading', [team], { isPending: true }],
        ['no images', [team], { data: { rows: [], benchmarkCases: [] } }],
        ['heatmap', [team], { data: { rows: [], benchmarkCases: cases } }],
    ])('shows only the %s state', (state, source, query) => {
        mockTeams(source, query);
        const { container } = renderHeatmap();
        expect(shownStates(container)).toEqual([state]);
    });

    it('retries a failed request', () => {
        mockTeams([team], { isError: true });
        renderHeatmap();
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(refetch).toHaveBeenCalledOnce();
    });
});
