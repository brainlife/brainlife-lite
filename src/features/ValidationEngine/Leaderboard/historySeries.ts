import { Batch, MetricGroup } from '@/domains/validation/validationEngine';
import { metricDirection, scoreValue } from '@/features/ValidationEngine/enginePresentation';

// Only call with a complete, server-scoped history. One chronological step per completion time.
export function bestScoreHistory(rows: Batch[], group: MetricGroup, metric: string, search = '') {
    const points = rows
        .filter(
            (row) =>
                row.status === 'complete' &&
                !row.leaderboardHidden &&
                row.team.toLowerCase().includes(search.trim().toLowerCase()) &&
                row.completedAt &&
                Number.isFinite(Date.parse(row.completedAt)) &&
                scoreValue(row.summary?.[group]?.[metric]) !== undefined
        )
        .sort((a, b) => Date.parse(a.completedAt!) - Date.parse(b.completedAt!) || a.id.localeCompare(b.id));
    const result: { date: Date; score: number; row: Batch }[] = [];
    let best: Batch | undefined;
    for (const row of points) {
        const value = scoreValue(row.summary?.[group]?.[metric])!;
        const old = best ? scoreValue(best.summary?.[group]?.[metric])! : undefined;
        if (old === undefined || (metricDirection(metric) === 'lower' ? value < old : value > old)) best = row;
        const item = {
            date: new Date(row.completedAt!),
            score: scoreValue(best!.summary?.[group]?.[metric])!,
            row: best!,
        };
        if (result.at(-1)?.date.getTime() === item.date.getTime()) result[result.length - 1] = item;
        else result.push(item);
    }
    return result;
}
