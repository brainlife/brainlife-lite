import type { BatchQueueStatus, IBatchQueueMetrics } from '@/domains/resource/resourceQueries';

// Same order and labels as the classic Queue Metrics tab (components/awsbatchmetrics.vue).
export const QUEUE_STATUSES: { status: BatchQueueStatus; label: string }[] = [
    { status: 'SUBMITTED', label: 'Submitted' },
    { status: 'PENDING', label: 'Pending' },
    { status: 'RUNNABLE', label: 'Runnable' },
    { status: 'STARTING', label: 'Starting' },
    { status: 'RUNNING', label: 'Running' },
];

/** Live counts are usable only when AWS answered for every status. */
export function hasLiveCounts(queueMetrics: IBatchQueueMetrics | undefined): boolean {
    if (!queueMetrics || queueMetrics.live_error) return false;
    return QUEUE_STATUSES.every(({ status }) => Number.isFinite(queueMetrics.counts[status]));
}

/** Jobs waiting or running in the queue, or null when the live counts are unavailable. */
export function activeJobCount(queueMetrics: IBatchQueueMetrics | undefined): number | null {
    if (!queueMetrics || !hasLiveCounts(queueMetrics)) return null;
    return QUEUE_STATUSES.reduce((total, { status }) => total + (queueMetrics.counts[status] ?? 0), 0);
}

/** Percent of the last 24h's finished jobs that succeeded, one decimal, or null when none finished. */
export function successRatePercent(succeeded = 0, failed = 0): string | null {
    const finished = succeeded + failed;
    if (!finished) return null;
    return ((succeeded / finished) * 100).toFixed(1);
}

/** Bar length for each status, relative to the busiest one (0–100). */
export function queueBarWidths(queueMetrics: IBatchQueueMetrics): Record<BatchQueueStatus, number> {
    const counts = QUEUE_STATUSES.map(({ status }) => queueMetrics.counts[status] ?? 0);
    const busiest = Math.max(1, ...counts);
    return Object.fromEntries(
        QUEUE_STATUSES.map(({ status }, index) => [status, Math.round((counts[index] / busiest) * 100)])
    ) as Record<BatchQueueStatus, number>;
}
