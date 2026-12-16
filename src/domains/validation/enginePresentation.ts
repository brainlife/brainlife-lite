import { Batch, MetricGroup, MetricSummary } from '@/domains/validation/validationEngine';
import { statusColors } from '@/domains/task/Task.consts';

// Shared presentation rules: never assign a direction to a diagnostic count.
export const metricNames: Record<string, string> = {
    tp_fraction: 'True positive fraction',
    tn_fraction: 'True negative fraction',
    fp_fraction: 'False positive fraction',
    fn_fraction: 'False negative fraction',
    dice: 'Dice',
    accuracy: 'Accuracy',
    precision: 'Precision',
    recall: 'Recall',
    specificity: 'Specificity',
    iou: 'IoU',
    fpr: 'False positive rate',
    fdr: 'False discovery rate',
    tp: 'True positive voxels',
    tn: 'True negative voxels',
    fp: 'False positive voxels',
    fn: 'False negative voxels',
};
export const metricLabel = (key: string) =>
    metricNames[key] || key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
export const metricDirection = (key: string) => {
    if (['dice', 'accuracy', 'precision', 'recall', 'specificity', 'iou'].includes(key)) return 'higher';
    if (['fpr', 'fdr', 'fp_fraction', 'fn_fraction'].includes(key)) return 'lower';
    return undefined;
};
export const metricUnit = (key: string) =>
    ['tp', 'tn', 'fp', 'fn'].includes(key) || key.includes('voxels')
        ? 'voxels'
        : metricDirection(key) || key.includes('fraction')
          ? '0–1'
          : '—';
export const scoreValue = (value?: MetricSummary) =>
    value && value.n > 0 && typeof value.mean === 'number' && Number.isFinite(value.mean) ? value.mean : undefined;
export function rankedBatches(batches: Batch[], group: MetricGroup, metric: string) {
    return [...batches].sort((a, b) => {
        const x = scoreValue(a.summary?.[group]?.[metric]),
            y = scoreValue(b.summary?.[group]?.[metric]);
        if (x === undefined) return y === undefined ? a.team.localeCompare(b.team) : 1;
        if (y === undefined) return -1;
        return (metricDirection(metric) === 'lower' ? x - y : y - x) || a.team.localeCompare(b.team);
    });
}
export function batchRank(batch: Batch, rows: Batch[], group: MetricGroup, metric: string) {
    const value = scoreValue(batch.summary?.[group]?.[metric]);
    if (!batch.comparisonKey || batch.leaderboardHidden || !metricDirection(metric) || value === undefined)
        return undefined;
    return (
        1 +
        rows.filter((other) => {
            const score = scoreValue(other.summary?.[group]?.[metric]);
            return (
                other.comparisonKey === batch.comparisonKey &&
                !other.leaderboardHidden &&
                score !== undefined &&
                (metricDirection(metric) === 'lower' ? score < value : score > value)
            );
        }).length
    );
}
export function evaluationStatus(batch: Batch, errors: Record<string, string> = {}) {
    if (batch.storageRecovery && ['waiting', 'retrying', 'ready'].includes(batch.storageRecovery.state))
        return { label: 'Retrying storage', kind: 'active' as const, color: statusColors.running };
    if (
        ['failed', 'needs_attention'].includes(batch.status) ||
        batch.files?.some((file) => ['failed', 'needs_attention'].includes(file.status) || errors[file.id]) ||
        (batch.storageRecovery && ['exhausted', 'blocked'].includes(batch.storageRecovery.state))
    )
        return { label: 'Needs attention', kind: 'attention' as const, color: statusColors.failure };
    if (batch.status === 'complete')
        return { label: 'Complete', kind: 'complete' as const, color: statusColors.success };
    if (batch.files?.some((file) => file.status === 'awaiting_upload'))
        return { label: 'Upload pending', kind: 'active' as const, color: statusColors.running };
    return { label: 'In progress', kind: 'active' as const, color: statusColors.running };
}

export const engineTableSx = {
    tableLayout: 'fixed',
    '& .MuiTableCell-root': { borderColor: 'divider', px: { xs: 1, sm: 2 }, py: 1.75, fontSize: '.82rem' },
    '& .MuiTableCell-head': {
        bgcolor: 'action.hover',
        color: 'text.secondary',
        fontSize: '.72rem',
        fontWeight: 600,
        py: 1.25,
    },
    '& .MuiTableBody-root .MuiTableRow-root:last-child > *': { borderBottom: 0 },
};
export const metricTabsSx = {
    minHeight: 34,
    bgcolor: 'action.hover',
    borderRadius: 1.5,
    p: 0.5,
    width: 'fit-content',
    maxWidth: '100%',
    '& .MuiTabs-indicator': { display: 'none' },
    '& .MuiTab-root': {
        minHeight: 32,
        px: 1.5,
        py: 0.5,
        textTransform: 'none',
        fontSize: '.78rem',
        borderRadius: 1,
        minWidth: 0,
    },
    '& .Mui-selected': { bgcolor: 'background.paper', color: 'text.primary', boxShadow: '0 1px 3px #12233d18' },
};

export const engineFilterSx = {
    '& .MuiOutlinedInput-root': {
        height: { xs: 40, sm: 36 },
        fontSize: '.8125rem',
        borderRadius: '6px',
    },
    '& .MuiInputLabel-root': { fontSize: '.8125rem' },
    '& .MuiInputLabel-shrink': { transform: 'translate(14px, -7px) scale(0.85)' },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
    '& .MuiSelect-select': { py: 0.75 },
};
