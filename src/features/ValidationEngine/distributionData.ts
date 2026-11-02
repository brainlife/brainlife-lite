import { CaseScore, MetricGroup } from './validationEngine';

// Linear interpolation at (n - 1) * p (R type 7), using each image once.
function quantile(sorted: number[], p: number) {
    const index = (sorted.length - 1) * p;
    const low = Math.floor(index);
    return sorted[low] + (sorted[Math.ceil(index)] - sorted[low]) * (index - low);
}

export function imageDistribution(cases: CaseScore[], group: MetricGroup, metric: string) {
    const seen = new Set<string>();
    const points = cases.flatMap((item) => {
        if (seen.has(item.caseId)) return [];
        seen.add(item.caseId);
        const value = item.metrics?.[group]?.[metric];
        return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
            ? [{ caseId: item.caseId, value }]
            : [];
    });
    if (!points.length) return undefined;
    const sorted = points.map((p) => p.value).sort((a, b) => a - b);
    const q1 = quantile(sorted, 0.25),
        median = quantile(sorted, 0.5),
        q3 = quantile(sorted, 0.75);
    const iqr = q3 - q1;
    const lower = sorted.find((v) => v >= q1 - 1.5 * iqr)!;
    const upper = [...sorted].reverse().find((v) => v <= q3 + 1.5 * iqr)!;
    return {
        points,
        n: points.length,
        q1,
        median,
        q3,
        lower,
        upper,
        outliers: points.filter((p) => p.value < lower || p.value > upper),
    };
}
