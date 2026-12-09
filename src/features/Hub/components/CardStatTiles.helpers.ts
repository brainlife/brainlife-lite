import type { WindowSummary } from '../Hub.helpers';

export function percentChange(current: number, previous: number): number | null {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
}

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

export function runsTileDetail(last30: WindowSummary): string {
    if (last30.successRate === null) return 'no runs ended';
    const runsChange = percentChange(last30.finished + last30.failed, last30.previousRuns);
    return `${last30.successRate.toFixed(1)}% succeeded · ${last30.failed.toLocaleString()} failed${runsChange === null ? '' : ` · ${signed(runsChange)}`}`;
}

export function computeTileDetail(last30: WindowSummary): string {
    const hoursChange = percentChange(last30.computeHours, last30.previousComputeHours);
    return hoursChange === null ? 'no earlier runs to compare' : `${signed(hoursChange)} vs previous 30 days`;
}
