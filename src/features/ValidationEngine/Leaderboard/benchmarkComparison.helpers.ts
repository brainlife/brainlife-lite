import { Batch, MetricGroup } from '@/domains/validation/validationEngine';
import { rankedBatches, scoreValue } from '@/features/ValidationEngine/enginePresentation';

export const MAX_PINNED_TEAMS = 5;

export const isEligibleForComparison = (row: Batch) =>
    !!row.comparisonKey && !row.leaderboardHidden && row.status === 'complete';

// Images per complete submission, as one number or a range when teams differ.
export function imageCountLabel(eligible: Batch[]) {
    const counts = eligible.map((row) => row.fileCount).filter((n) => n > 0);
    if (!counts.length) return '—';
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    return min === max ? String(counts[0]) : `${min}–${max}`;
}

export function bestScoreSummary(eligible: Batch[], group: MetricGroup, metric: string) {
    const best = rankedBatches(eligible, group, metric)[0];
    const value = scoreValue(best?.summary?.[group]?.[metric]);
    const ties =
        value === undefined ? 0 : eligible.filter((row) => scoreValue(row.summary?.[group]?.[metric]) === value).length;
    return { best, value, ties };
}

// Toggle a team in the pinned list, keeping at most five. Only pinned teams still on screen count.
export function togglePinnedTeam(pinnedIds: string[], visiblePinnedIds: string[], teamId: string) {
    if (pinnedIds.includes(teamId)) return pinnedIds.filter((id) => id !== teamId);
    return visiblePinnedIds.length < MAX_PINNED_TEAMS ? [...visiblePinnedIds, teamId] : pinnedIds;
}
