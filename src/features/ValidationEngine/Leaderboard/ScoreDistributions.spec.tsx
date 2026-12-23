import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import ScoreDistributions from './ScoreDistributions';
import { useTeamDistributions } from './useTeamDistributions';

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('@/lib/useElementWidth', () => ({ useElementWidth: () => ({ ref: { current: null }, width: 800 }) }));
vi.mock('@/ui/DotBoxPlot', () => ({ default: () => <div>Plot</div> }));
vi.mock('@/ui/PinnableColumnLabels', () => ({ default: () => null }));
vi.mock('./useTeamDistributions', () => ({ useTeamDistributions: vi.fn() }));

const team = { id: 'a', team: 'A' } as Batch;
const refetch = vi.fn();
const mockTeams = (source: Batch[], query: object) =>
    vi.mocked(useTeamDistributions).mockReturnValue({
        source,
        visible: source,
        pages: 1,
        currentPage: 1,
        query: { refetch, ...query },
    } as unknown as ReturnType<typeof useTeamDistributions>);
const renderDistributions = () =>
    render(
        <ScoreDistributions
            rows={[team]}
            selected={[]}
            comparisonKey="k"
            group="raw"
            metric="dice"
            onOpen={() => undefined}
            onSelect={() => undefined}
        />
    );
const shownStates = (container: HTMLElement) =>
    [
        screen.queryByText('No eligible teams match these filters.') && 'no teams',
        screen.queryByText(/^Per-image scores are unavailable/) && 'error',
        container.querySelector('.MuiSkeleton-root') && 'loading',
        screen.queryByText('Plot') && 'plot',
    ].filter(Boolean);

beforeEach(() => vi.clearAllMocks());

describe('ScoreDistributions states', () => {
    it.each([
        ['no teams', [], { isError: true, isPending: true }],
        ['error', [team], { isError: true, isPending: true }],
        ['loading', [team], { isPending: true }],
        ['plot', [team], { data: { comparisonKey: 'k', rows: [] } }],
    ])('shows only the %s state', (state, source, query) => {
        mockTeams(source, query);
        const { container } = renderDistributions();
        expect(shownStates(container)).toEqual([state]);
    });

    it('retries a failed request', () => {
        mockTeams([team], { isError: true });
        renderDistributions();
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(refetch).toHaveBeenCalledOnce();
    });
});
