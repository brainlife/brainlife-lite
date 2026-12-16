import { BenchmarkDistributions, Batch } from './validationEngine';
import { distributionChartRows, distributionGuideParagraphs, imageDistribution } from './distributionData';

const metrics = (value: number | null) => ({ raw: { dice: value } });
const batch = (id: string, fileCount: number, mean?: number, n = 4) =>
    ({
        id,
        team: id,
        fileCount,
        summary: mean === undefined ? undefined : { raw: { dice: { mean, std: 0, n } } },
    }) as Batch;
const distributions: BenchmarkDistributions = {
    comparisonKey: 'k',
    benchmarkCases: [{ id: 'bc1', label: 'Image A' }],
    rows: [
        {
            batchId: 'a',
            expectedCaseCount: 9,
            cases: [
                { caseId: 'case-1', benchmarkCaseId: 'bc1', metrics: metrics(0.2) },
                { caseId: 'case-2', metrics: metrics(0.4) },
                { caseId: 'case-3', metrics: metrics(0.6) },
                { caseId: 'slide-4', metrics: metrics(0.8) },
            ],
        },
    ],
};

describe('imageDistribution', () => {
    it('ignores duplicate cases and scores outside 0 to 1', () => {
        const data = imageDistribution(
            [
                { caseId: 'x', metrics: metrics(0.5) },
                { caseId: 'x', metrics: metrics(0.9) },
                { caseId: 'y', metrics: metrics(1.5) },
                { caseId: 'z', metrics: metrics(null) },
            ],
            'raw',
            'dice'
        );
        expect(data?.points).toEqual([{ caseId: 'x', value: 0.5 }]);
        expect(imageDistribution([], 'raw', 'dice')).toBeUndefined();
    });
});

describe('distributionChartRows', () => {
    it('builds stats, shared labels and the expected count for a team with scores', () => {
        const [row] = distributionChartRows([batch('a', 3, 0.5)], distributions, 'raw', 'dice');
        expect(row.data?.n).toBe(4);
        expect(row.data?.mean).toBeCloseTo(0.5);
        expect(row.expected).toBe(9);
        expect(row.labels.get('case-1')).toEqual({ label: 'Image A', shared: true });
        expect(row.labels.get('case-2')).toEqual({ label: 'Submission image 2', shared: false });
        expect(row.labels.get('slide-4')).toEqual({ label: 'Submission image 004', shared: false });
        expect(row.matchesSummary).toBe(true);
    });

    it('flags a leaderboard summary that disagrees with the plotted scores', () => {
        const [row] = distributionChartRows([batch('a', 3, 0.7)], distributions, 'raw', 'dice');
        expect(row.matchesSummary).toBe(false);
        const [other] = distributionChartRows([batch('a', 3, 0.5, 5)], distributions, 'raw', 'dice');
        expect(other.matchesSummary).toBe(false);
    });

    it('falls back to the file count and no data for a team the API did not return', () => {
        const [row] = distributionChartRows([batch('b', 7, 0.5)], distributions, 'raw', 'dice');
        expect(row.data).toBeUndefined();
        expect(row.expected).toBe(7);
        expect(row.matchesSummary).toBe(false);
        expect(row.labels.size).toBe(0);
    });

    it('handles distributions that have not loaded yet', () => {
        const rows = distributionChartRows([batch('a', 2), batch('b', 3)], undefined, 'raw', 'dice');
        expect(rows.map((item) => item.expected)).toEqual([2, 3]);
        expect(rows.every((item) => !item.data)).toBe(true);
    });
});

describe('distributionGuideParagraphs', () => {
    it('keeps the four reading-guide paragraphs', () => {
        expect(distributionGuideParagraphs).toHaveLength(4);
    });
});
