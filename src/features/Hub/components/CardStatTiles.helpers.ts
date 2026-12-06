import type { WindowSummary } from '../Hub.helpers';

/** Percent change from `previous` to `current`, rounded; null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
}

const signed = (percent: number) => `${percent > 0 ? '+' : ''}${percent}%`;

/** "96.0% succeeded · 2 failed · +12%" for the runs tile; "no runs ended" when none did. */
export function runsTileDetail(last30: WindowSummary): string {
    if (last30.successRate === null) return 'no runs ended';
    const runsChange = percentChange(last30.finished + last30.failed, last30.previousRuns);
    return `${last30.successRate.toFixed(1)}% succeeded · ${last30.failed.toLocaleString()} failed${runsChange === null ? '' : ` · ${signed(runsChange)}`}`;
}

/** "+12% vs previous 30 days" for the compute tile. */
export function computeTileDetail(last30: WindowSummary): string {
    const hoursChange = percentChange(last30.computeHours, last30.previousComputeHours);
    return hoursChange === null ? 'no earlier runs to compare' : `${signed(hoursChange)} vs previous 30 days`;
}
