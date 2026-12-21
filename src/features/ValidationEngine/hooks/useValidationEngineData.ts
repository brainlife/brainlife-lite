import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Batch, engineApi } from '@/domains/validation/validationEngine';
import { completedBatchKey } from '@/features/ValidationEngine/validationEngine.helpers';

/** The page's config, batch and leaderboard reads, and the leaderboard visibility change. */
export function useValidationEngineData(account: number | undefined, isAdmin: boolean) {
    const cache = useQueryClient();
    const config = useQuery({ queryKey: ['validation-engine', 'config', account], queryFn: engineApi.config });
    const batches = useQuery({
        queryKey: ['validation-engine', 'batches', account],
        queryFn: engineApi.batches,
        refetchInterval: 5000,
    });
    const leaderboard = useQuery({
        queryKey: ['validation-engine', 'leaderboard', account, isAdmin],
        queryFn: () => engineApi.leaderboard(isAdmin),
        refetchInterval: 15000,
    });
    const setLeaderboardVisibility = async (id: string, hidden: boolean) => {
        await engineApi.setLeaderboardVisibility(id, hidden);
        await cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard'] });
        await cache.resetQueries({ queryKey: ['validation-engine', 'history'] });
        await cache.resetQueries({ queryKey: ['validation-engine', 'distributions'] });
    };
    return { config, batches, leaderboard, setLeaderboardVisibility };
}

/** Refreshes the leaderboard whenever another of the given batches completes. */
export function useLeaderboardRefresh(account: number | undefined, batches: Batch[]) {
    const cache = useQueryClient();
    const completedBatches = completedBatchKey(batches);
    useEffect(() => {
        if (completedBatches) void cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard', account] });
    }, [completedBatches, cache, account]);
}
