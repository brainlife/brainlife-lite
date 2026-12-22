import { Batch, METRICS, MetricGroup } from '@/domains/validation/validationEngine';
import { metricDirection, rankedBatches } from '@/features/ValidationEngine/enginePresentation';

export type LeaderboardView = {
    batches: Batch[];
    isAdmin: boolean;
    showHidden: boolean;
    comparison: string;
    group: MetricGroup;
    sort: string;
    search: string;
};

const SECONDARY_COLUMNS = ['dice', 'accuracy', 'precision'];

export function deriveLeaderboard({ batches, isAdmin, showHidden, comparison, group, sort, search }: LeaderboardView) {
    const listed = isAdmin && showHidden ? batches : batches.filter((batch) => !batch.leaderboardHidden);
    // A comparison key includes the challenge revision, anonymous subjects, datatypes and image metadata.
    // Never mix different comparison keys in a ranked table, including legacy results without a key.
    const sets = [...new Set(listed.map((batch) => batch.comparisonKey || ''))].sort((a, b) => {
        if (!a) return 1;
        if (!b) return -1;
        return a.localeCompare(b);
    });
    const selectedSet = sets.includes(comparison) ? comparison : sets[0];
    const sameSet = listed.filter((batch) => (batch.comparisonKey || '') === selectedSet);
    const shown = rankedBatches(sameSet, group, sort).filter((batch) =>
        batch.team.toLowerCase().includes(search.trim().toLowerCase())
    );
    const keys = [
        ...new Set([...METRICS, ...batches.flatMap((batch) => Object.keys(batch.summary?.[group] || {}))]),
    ].filter((key) => metricDirection(key));
    const columns = [sort, ...SECONDARY_COLUMNS.filter((key) => key !== sort)].slice(0, 3);
    return { listed, sets, selectedSet, sameSet, shown, keys, columns };
}
