import { Batch } from '@/domains/validation/validationEngine';
import { ConsistencyPoint, consistencyChartModel, consistencyPoints, teamMeanBins } from './consistencyData';

const point = (id: string, mean: number, sd?: number): ConsistencyPoint => ({
    row: { id, team: id } as Batch,
    mean,
    sd,
    n: 5,
});
const batch = (id: string, score: { mean: number | null; std: number | null; n: number } | undefined) =>
    ({
        id,
        team: id,
        summary: { raw: score ? { dice: score } : {}, target_informed_neighbor_corrected: {} },
    }) as Batch;

describe('consistencyPoints', () => {
    it('keeps teams with a bounded mean and drops the rest', () => {
        const points = consistencyPoints(
            [
                batch('ok', { mean: 0.5, std: 0.1, n: 4 }),
                batch('high', { mean: 1.2, std: 0.1, n: 4 }),
                batch('negative', { mean: -0.1, std: 0.1, n: 4 }),
                batch('none', undefined),
            ],
            'raw',
            'dice'
        );
        expect(points.map((item) => item.row.id)).toEqual(['ok']);
    });

    it('needs two images and a valid std to report variation', () => {
        const [single, negative, valid] = consistencyPoints(
            [
                batch('single', { mean: 0.5, std: 0.1, n: 1 }),
                batch('negative', { mean: 0.5, std: -1, n: 4 }),
                batch('valid', { mean: 0.5, std: 0, n: 2 }),
            ],
            'raw',
            'dice'
        );
        expect(single.sd).toBeUndefined();
        expect(negative.sd).toBeUndefined();
        expect(valid.sd).toBe(0);
    });
});

describe('teamMeanBins', () => {
    it('counts team means in ten intervals that include their lower bound, with 1.0 in the last', () => {
        const bins = teamMeanBins([point('a', 0), point('b', 0.1), point('c', 0.19), point('d', 1)]);
        expect(bins.map((bin) => bin.count)).toEqual([1, 2, 0, 0, 0, 0, 0, 0, 0, 1]);
        expect(bins[0].label).toBe('0.0–0.1');
        expect(bins[9].label).toBe('0.9–1.0');
    });
});

describe('consistencyChartModel', () => {
    const points = [point('a', 0.2, 0.1), point('b', 0.2, 0.1), point('c', 0.6, 0.2), point('d', 0.8)];

    it('splits plotted teams into pinned and background teams', () => {
        const model = consistencyChartModel(points, ['c', 'd']);
        expect(model.plotted.map((item) => item.row.id)).toEqual(['a', 'b', 'c']);
        expect(model.selected.map((item) => item.row.id)).toEqual(['c', 'd']);
        expect(model.background.map((item) => item.row.id)).toEqual(['a', 'b']);
    });

    it('scales the SD axis to 115% of the largest SD but never below 0.05', () => {
        expect(consistencyChartModel(points, []).maxSd).toBeCloseTo(0.23);
        expect(consistencyChartModel([point('a', 0.5, 0.01)], []).maxSd).toBe(0.05);
        expect(consistencyChartModel([], []).maxSd).toBe(0.05);
    });

    it('counts teams that sit on the same position', () => {
        expect(consistencyChartModel(points, []).samePositions).toBe(1);
    });

    it('does not count teams with the same mean but a different SD as overlapping', () => {
        const model = consistencyChartModel([point('a', 0.5, 0.1), point('b', 0.5, 0.2)], []);
        expect(model.samePositions).toBe(0);
    });

    it('bins every team by mean, including teams without an SD', () => {
        const model = consistencyChartModel(points, []);
        expect(model.bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(4);
        expect(model.bins[8].count).toBe(1);
    });

    it('offers the field distribution from twenty scored teams', () => {
        const many = Array.from({ length: 20 }, (_, index) => point(`t${index}`, 0.5, 0.1));
        expect(consistencyChartModel(many, []).distributionAvailable).toBe(true);
        expect(consistencyChartModel(many.slice(1), []).distributionAvailable).toBe(false);
    });

    it('sizes the histogram to its fullest bin, at least one', () => {
        expect(consistencyChartModel(points, []).maxBin).toBe(2);
        expect(consistencyChartModel([], []).maxBin).toBe(1);
    });
});
