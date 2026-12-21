import { useState } from 'react';
import { Batch } from '@/domains/validation/validationEngine';
import { isEligibleForComparison, togglePinnedTeam } from './benchmarkComparison.helpers';

// Only complete, visible teams in the current scope count as selected. Pinning a new team drops pins hidden by the current filter.
export function useBenchmarkSelection(rows: Batch[], scopeRows: Batch[]) {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const eligible = rows.filter(isEligibleForComparison);
    const selected = scopeRows.filter(
        (row) => !row.leaderboardHidden && row.status === 'complete' && selectedIds.includes(row.id)
    );
    const validSelectedIds = selected.map((row) => row.id);
    const handleTeamPinToggle = (row: Batch) =>
        setSelectedIds((ids) => togglePinnedTeam(ids, validSelectedIds, row.id));
    return { eligible, selected, validSelectedIds, handleTeamPinToggle, clearSelection: () => setSelectedIds([]) };
}
