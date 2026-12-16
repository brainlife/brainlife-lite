import { Batch, MetricGroup } from '@/domains/validation/validationEngine';
import { scoreValue } from './enginePresentation';

export type ConsistencyPoint = { row: Batch; mean: number; sd?: number; n: number };

export function consistencyPoints(rows: Batch[], group: MetricGroup, metric: string): ConsistencyPoint[] {
    return rows.flatMap((row) => {
        const score = row.summary?.[group]?.[metric];
        const mean = scoreValue(score);
        // This explorer supports bounded evaluation scores, never diagnostic voxel counts.
        if (mean === undefined || mean < 0 || mean > 1 || !score) return [];
        const sd =
            score.n >= 2 && typeof score.std === 'number' && Number.isFinite(score.std) && score.std >= 0
                ? score.std
                : undefined;
        return [{ row, mean, sd, n: score.n }];
    });
}

export function teamMeanBins(points: ConsistencyPoint[]) {
    const bins = Array.from({ length: 10 }, (_, index) => ({
        start: index / 10,
        end: (index + 1) / 10,
        label: `${(index / 10).toFixed(1)}–${((index + 1) / 10).toFixed(1)}`,
        count: 0,
    }));
    for (const point of points) bins[Math.min(9, Math.floor(point.mean * 10))].count++;
    return bins;
}
