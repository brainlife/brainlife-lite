import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Batch, engineApi } from '@/domains/validation/validationEngine';
import { useLeaderboardRefresh, useValidationEngineData } from './useValidationEngineData';

vi.mock('@/domains/validation/validationEngine', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/domains/validation/validationEngine')>();
    return {
        ...actual,
        engineApi: {
            config: vi.fn(),
            batches: vi.fn(),
            leaderboard: vi.fn(),
            setLeaderboardVisibility: vi.fn(),
        },
    };
});

const api = vi.mocked(engineApi);
const batch = (id: string, status = 'queued'): Batch => ({
    id,
    team: 'Team',
    description: '',
    status,
    fileCount: 0,
    createdAt: '',
    comparisonKey: '',
});

function wrapperFor(client: QueryClient) {
    return ({ children }: PropsWithChildren) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
    vi.clearAllMocks();
    api.config.mockResolvedValue({ ready: true, datatypes: [] });
    api.batches.mockResolvedValue([batch('a')]);
    api.leaderboard.mockResolvedValue([batch('b', 'complete')]);
    api.setLeaderboardVisibility.mockResolvedValue(undefined as never);
});

describe('useValidationEngineData', () => {
    it('loads the config, batches and the leaderboard for the admin view', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const { result } = renderHook(() => useValidationEngineData(7, true), { wrapper: wrapperFor(client) });
        await waitFor(() => expect(result.current.leaderboard.data).toEqual([batch('b', 'complete')]));
        expect(result.current.config.data).toEqual({ ready: true, datatypes: [] });
        expect(result.current.batches.data).toEqual([batch('a')]);
        expect(api.leaderboard).toHaveBeenCalledWith(true);
        expect(client.getQueryData(['validation-engine', 'leaderboard', 7, true])).toBeDefined();
        expect(client.getQueryData(['validation-engine', 'batches', 7])).toBeDefined();
        expect(client.getQueryData(['validation-engine', 'config', 7])).toBeDefined();
    });

    it('saves a visibility change, refreshes the leaderboard and resets history and distributions', async () => {
        const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        const invalidate = vi.spyOn(client, 'invalidateQueries');
        const reset = vi.spyOn(client, 'resetQueries');
        const { result } = renderHook(() => useValidationEngineData(7, false), { wrapper: wrapperFor(client) });
        await result.current.setLeaderboardVisibility('b', true);
        expect(api.setLeaderboardVisibility).toHaveBeenCalledWith('b', true);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'leaderboard'] });
        expect(reset).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'history'] });
        expect(reset).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'distributions'] });
    });
});

describe('useLeaderboardRefresh', () => {
    it('refreshes the leaderboard each time another batch completes', () => {
        const client = new QueryClient();
        const invalidate = vi.spyOn(client, 'invalidateQueries');
        const { rerender } = renderHook(({ batches }) => useLeaderboardRefresh(7, batches), {
            initialProps: { batches: [batch('a')] },
            wrapper: wrapperFor(client),
        });
        expect(invalidate).not.toHaveBeenCalled();

        rerender({ batches: [batch('a', 'complete')] });
        expect(invalidate).toHaveBeenCalledTimes(1);
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'leaderboard', 7] });

        rerender({ batches: [batch('a', 'complete'), batch('c')] });
        expect(invalidate).toHaveBeenCalledTimes(1);

        rerender({ batches: [batch('a', 'complete'), batch('c', 'complete')] });
        expect(invalidate).toHaveBeenCalledTimes(2);
    });
});
