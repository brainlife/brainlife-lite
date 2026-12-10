import { runsByKind, type WindowSummary } from '../Hub.helpers';

export function percentChange(current: number, previous: number): number | null {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
}

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

export function runsTileDetail(last30: WindowSummary, bidsAppRunCount: number): string {
    if (last30.successRate === null) return 'no runs ended';
    const runs = last30.finished + last30.failed;
    const runsChange = percentChange(runs, last30.previousRuns);
    return `${runsByKind(runs, bidsAppRunCount)}${last30.successRate.toFixed(1)}% succeeded · ${last30.failed.toLocaleString()} failed${runsChange === null ? '' : ` · ${signed(runsChange)}`}`;
}

export function computeTileDetail(last30: WindowSummary): string {
    const hoursChange = percentChange(last30.computeHours, last30.previousComputeHours);
    return hoursChange === null ? 'no earlier runs to compare' : `${signed(hoursChange)} vs previous 30 days`;
}
