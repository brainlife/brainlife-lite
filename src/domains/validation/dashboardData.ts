import { Batch } from '@/domains/validation/validationEngine';
import { evaluationStatus } from './enginePresentation';

export type ActivityPeriod = '7' | '30' | '90' | 'all';
export type ActivityScope = { period: ActivityPeriod; team: string; day: string };
export const HISTORY_LIMIT = 100;
export const LEADERBOARD_LIMIT = 1000;
const DAY = 86400000;
export function utcDay(value: string) {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}
export function activityWindow(period: ActivityPeriod, now = new Date()) {
    const end = Date.parse(`${utcDay(now.toISOString())}T00:00:00Z`);
    return { start: period === 'all' ? -Infinity : end - (Number(period) - 1) * DAY, end: end + DAY };
}
export function activityRows(batches: Batch[], scope: ActivityScope, now = new Date()) {
    const { start, end } = activityWindow(scope.period, now);
    return batches.filter((batch) => {
        const date = Date.parse(batch.createdAt);
        return (
            (!scope.team || batch.team === scope.team) &&
            (Number.isFinite(date) ? date >= start && date < end : scope.period === 'all') &&
            (!scope.day || utcDay(batch.createdAt) === scope.day)
        );
    });
}
export function activityCounts(batches: Batch[], errors: Record<string, string> = {}) {
    return batches.reduce(
        (counts, batch) => {
            counts[evaluationStatus(batch, errors).kind]++;
            return counts;
        },
        { all: batches.length, active: 0, attention: 0, complete: 0 }
    );
}
export function activityDays(
    batches: Batch[],
    period: ActivityPeriod,
    errors: Record<string, string> = {},
    now = new Date()
) {
    const { start, end } = activityWindow(period, now);
    const dates = batches.map((b) => Date.parse(`${utcDay(b.createdAt)}T00:00:00Z`)).filter(Number.isFinite);
    // For all loaded history, show occupied dates instead of manufacturing an unbounded timeline.
    const days =
        period === 'all'
            ? [...new Set(dates)].sort((a, b) => a - b)
            : Array.from({ length: Math.round((end - start) / DAY) }, (_, i) => start + i * DAY);
    return days.map((date) => {
        const day = utcDay(new Date(date).toISOString());
        return {
            day,
            ...activityCounts(
                batches.filter((b) => utcDay(b.createdAt) === day),
                errors
            ),
        };
    });
}
