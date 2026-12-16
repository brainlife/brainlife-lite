import { useState } from 'react';
import { Batch } from './validationEngine';
import { isEligibleForComparison, togglePinnedTeam } from './benchmarkComparison.helpers';

// Pinned teams stay pinned while the filters change, but only teams still in scope are used.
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
