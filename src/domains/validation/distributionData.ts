import {
    BenchmarkDistributions,
    Batch,
    CaseScore,
    MetricGroup,
    MetricSummary,
} from '@/domains/validation/validationEngine';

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
        mean: points.reduce((sum, point) => sum + point.value, 0) / points.length,
        q1,
        median,
        q3,
        lower,
        upper,
        outliers: points.filter((p) => p.value < lower || p.value > upper),
    };
}

// Match the precision displayed in the leaderboard, but only for equal case counts.
export function distributionMatchesSummary(data: { mean: number; n: number }, summary: MetricSummary | undefined) {
    return (
        !!summary &&
        summary.n === data.n &&
        typeof summary.mean === 'number' &&
        Number.isFinite(summary.mean) &&
        data.mean.toFixed(4) === summary.mean.toFixed(4)
    );
}

// Resolve shared anonymous identities only through the API's declared comparison-set manifest.
// Unmapped scores keep submission-local labels and must not imply a cross-team match.
export function distributionCaseLabels(cases: CaseScore[], benchmarkCases?: { id: string; label: string }[]) {
    const sharedLabels = new Map((benchmarkCases || []).map((item) => [item.id, item.label]));
    return new Map(
        cases.map((item, index) => {
            const shared = item.benchmarkCaseId ? sharedLabels.get(item.benchmarkCaseId) : undefined;
            const localNumber = /^case-(\d+)$/.exec(item.caseId)?.[1] || String(index + 1).padStart(3, '0');
            return [item.caseId, { label: shared || `Submission image ${localNumber}`, shared: !!shared }];
        })
    );
}

// One row per visible team, joining its warehouse case scores to the shared labels and the leaderboard summary.
export function distributionChartRows(
    visible: Batch[],
    distributions: BenchmarkDistributions | undefined,
    group: MetricGroup,
    metric: string
) {
    return visible.map((row) => {
        const entry = distributions?.rows.find((item) => item.batchId === row.id);
        const data = entry ? imageDistribution(entry.cases, group, metric) : undefined;
        return {
            row,
            labels: distributionCaseLabels(entry?.cases || [], distributions?.benchmarkCases),
            matchesSummary: data ? distributionMatchesSummary(data, row.summary?.[group]?.[metric]) : false,
            expected: entry?.expectedCaseCount ?? row.fileCount,
            data,
        };
    });
}

export type DistributionChartRow = ReturnType<typeof distributionChartRows>[number];

export const distributionGuideParagraphs = [
    'Each dot is one image’s score. Every image has equal weight. The diamond shows their mean; the line inside the box shows their median.',
    'The box contains the middle 50% of scores. Whiskers reach the outer scores within 1.5 times that box’s range. Hollow dots mark scores beyond the whiskers.',
    'Whiskers show spread, not standard deviation or confidence intervals. The leaderboard ranks by mean; the diamond matches it when the same image scores are available.',
    'Missing scores are omitted, never replaced with zero. With fewer than four scores, only dots and the mean are shown. Use the pin buttons to compare up to five teams.',
];
