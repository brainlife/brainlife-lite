import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Batch } from '@/domains/validation/validationEngine';
import EngineLeaderboard from './EngineLeaderboard';

vi.mock('./BenchmarkOverview', () => ({ default: () => null }));

const batch = {
    id: 'b1',
    team: 'Alpha',
    description: '',
    status: 'complete',
    fileCount: 1,
    createdAt: '2026-01-01T00:00:00Z',
    comparisonKey: 'a',
    summary: { raw: { dice: { mean: 0.5, std: 0, n: 1 } }, target_informed_neighbor_corrected: {} },
} as Batch;

describe('EngineLeaderboard visibility errors', () => {
    it('clears a failed hide error as soon as the same result is opened again', async () => {
        const onVisibilityChange = vi.fn().mockRejectedValue(new Error('Could not save'));
        render(
            <MemoryRouter>
                <EngineLeaderboard batches={[batch]} loading={false} isAdmin onVisibilityChange={onVisibilityChange} />
            </MemoryRouter>
        );
        fireEvent.click(screen.getAllByText('Alpha')[0]);
        fireEvent.click(await screen.findByRole('button', { name: 'Hide from leaderboard' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Hide result' }));
        await waitFor(() => expect(onVisibilityChange).toHaveBeenCalledWith('b1', true));
        fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.queryByRole('button', { name: 'Hide result' })).toBeNull());
        expect(await screen.findByRole('alert')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Close team results' }));
        await waitFor(() => expect(screen.queryByRole('button', { name: 'Hide from leaderboard' })).toBeNull());
        fireEvent.click(screen.getAllByText('Alpha')[0]);
        await screen.findByRole('button', { name: 'Hide from leaderboard' });
        expect(screen.queryByRole('alert')).toBeNull();
    });
});

describe('EngineLeaderboard team count', () => {
    const renderCount = (props: Partial<Parameters<typeof EngineLeaderboard>[0]>) =>
        render(
            <MemoryRouter>
                <EngineLeaderboard batches={[batch]} loading={false} {...props} />
            </MemoryRouter>
        );

    it('counts the listed teams', () => {
        const { unmount } = renderCount({});
        expect(screen.getByText('1 team')).toBeTruthy();
        unmount();
        renderCount({ batches: [batch, { ...batch, id: 'b2', team: 'Beta' }] });
        expect(screen.getByText('2 teams')).toBeTruthy();
    });

    it.each([
        ['loading', { loading: true, error: 'Offline' }, true],
        ['an error', { error: 'Offline' }, false],
    ])('shows no count during %s', (_, props, hasSkeleton) => {
        renderCount(props);
        expect(screen.queryByText(/^\d+ teams?$/)).toBeNull();
        const heading = screen.getByRole('heading', { name: 'Team rankings' });
        expect(!!heading.parentElement?.querySelector('.MuiSkeleton-root')).toBe(hasSkeleton);
    });
});
