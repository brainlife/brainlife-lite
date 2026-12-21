import { BenchmarkDistributions } from '@/domains/validation/validationEngine';
import {
    benchmarkImageScore,
    hasUnmatchedScores,
    heatmapColor,
    heatmapColumnCount,
    heatmapGradient,
} from './heatmapData';

const mixPercent = (backgroundColor: string) => Number(backgroundColor.match(/(\d+)%\)$/)![1]);
const lightBrightness = (backgroundColor: string) =>
    backgroundColor
        .match(/\d+/g)!
        .map(Number)
        .reduce((sum, channel) => sum + channel, 0);

describe('heatmapColor', () => {
    it('gets darker as the score rises on a light surface', () => {
        expect(lightBrightness(heatmapColor(1).backgroundColor)).toBeLessThan(
            lightBrightness(heatmapColor(0).backgroundColor)
        );
    });

    it('starts exactly on the theme background in dark mode', () => {
        expect(heatmapColor(0, 'dark').backgroundColor).toContain('var(--mui-palette-background-paper)');
        expect(mixPercent(heatmapColor(0, 'dark').backgroundColor)).toBe(0);
    });

    it('gets brighter as the score rises on a dark surface', () => {
        const percents = [0, 0.25, 0.5, 0.75, 1].map((value) =>
            mixPercent(heatmapColor(value, 'dark').backgroundColor)
        );
        expect(percents).toEqual([...percents].sort((a, b) => a - b));
        expect(percents[4]).toBe(100);
    });

    it('keeps low dark scores close to the background and upper-middle scores bright', () => {
        expect(mixPercent(heatmapColor(0.1, 'dark').backgroundColor)).toBeLessThan(10);
        expect(mixPercent(heatmapColor(0.7, 'dark').backgroundColor)).toBeGreaterThan(80);
    });

    it('keeps readable text on both ends of both ramps', () => {
        expect(heatmapColor(0).color).toBe('#000');
        expect(heatmapColor(1).color).toBe('#fff');
        expect(heatmapColor(0, 'dark').color).toBe('#fff');
        expect(heatmapColor(1, 'dark').color).toBe('#000');
    });
});

describe('heatmapGradient', () => {
    it('runs the light ramp linearly from pale to dark', () => {
        expect(heatmapGradient('light')).toBe(
            'linear-gradient(to right,rgb(240,244,248),rgb(195,210,223),rgb(151,175,197),rgb(106,141,172),rgb(61,106,146))'
        );
    });

    it('starts on the theme background and ends near white in dark mode', () => {
        const stops = heatmapGradient('dark').match(/color-mix\([^)]*\)[^,)]*\)?/g)!;
        expect(stops[0]).toContain('var(--mui-palette-background-paper)');
        expect(heatmapGradient('dark')).toContain('rgb(245,250,255) 100%)');
    });
});

describe('heatmapColumnCount', () => {
    it('fits one column per 58px beside the name column', () => {
        expect(heatmapColumnCount(180 + 58 * 3, 180)).toBe(3);
        expect(heatmapColumnCount(180 + 58 * 3 - 1, 180)).toBe(2);
    });

    it('always shows at least one column and never more than twelve', () => {
        expect(heatmapColumnCount(0, 180)).toBe(1);
        expect(heatmapColumnCount(5000, 108)).toBe(12);
    });
});

describe('benchmarkImageScore', () => {
    const cases = [
        { caseId: 'a', benchmarkCaseId: 'b1', metrics: { raw: { dice: 0.7 } } },
        { caseId: 'b', benchmarkCaseId: 'b2', metrics: { raw: { dice: 1.4 } } },
        { caseId: 'c', benchmarkCaseId: 'b3', metrics: { raw: { dice: 0.1 } } },
        { caseId: 'd', benchmarkCaseId: 'b3', metrics: { raw: { dice: 0.2 } } },
    ];

    it('returns the score of the single case mapped to the benchmark image', () => {
        expect(benchmarkImageScore(cases, 'b1', 'raw', 'dice')).toBe(0.7);
    });

    it('returns nothing for missing, ambiguous or out-of-range scores', () => {
        expect(benchmarkImageScore(cases, 'none', 'raw', 'dice')).toBeUndefined();
        expect(benchmarkImageScore(cases, 'b3', 'raw', 'dice')).toBeUndefined();
        expect(benchmarkImageScore(cases, 'b2', 'raw', 'dice')).toBeUndefined();
        expect(benchmarkImageScore(cases, 'b1', 'raw', 'recall')).toBeUndefined();
    });
});

describe('hasUnmatchedScores', () => {
    const distributions = (benchmarkCaseId: string | null): BenchmarkDistributions => ({
        comparisonKey: 'k',
        benchmarkCases: [{ id: 'b1', label: 'A' }],
        rows: [{ batchId: 'x', expectedCaseCount: 1, cases: [{ caseId: 'c', benchmarkCaseId, metrics: {} }] }],
    });

    it('is false when every case maps to a manifest image', () => {
        expect(hasUnmatchedScores(distributions('b1'))).toBe(false);
    });

    it('is true when a case has no or an unknown benchmark image', () => {
        expect(hasUnmatchedScores(distributions('zzz'))).toBe(true);
        expect(hasUnmatchedScores(distributions(null))).toBe(true);
    });

    it('is true when only one of several rows or cases is unmatched', () => {
        const matched = { caseId: 'c1', benchmarkCaseId: 'b1', metrics: {} };
        const unmatched = { caseId: 'c2', benchmarkCaseId: 'zzz', metrics: {} };
        const withRows = (cases: (typeof matched)[][]): BenchmarkDistributions => ({
            comparisonKey: 'k',
            benchmarkCases: [{ id: 'b1', label: 'A' }],
            rows: cases.map((rowCases, index) => ({ batchId: `x${index}`, expectedCaseCount: 1, cases: rowCases })),
        });
        expect(hasUnmatchedScores(withRows([[matched], [unmatched]]))).toBe(true);
        expect(hasUnmatchedScores(withRows([[unmatched], [matched]]))).toBe(true);
        expect(hasUnmatchedScores(withRows([[matched, unmatched]]))).toBe(true);
        expect(hasUnmatchedScores(withRows([[unmatched, matched]]))).toBe(true);
    });

    it('is undefined before the distributions load', () => {
        expect(hasUnmatchedScores(undefined)).toBeUndefined();
    });
});
