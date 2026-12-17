import {
    DotBoxStats,
    PLOT_BOTTOM,
    PLOT_LEFT,
    PLOT_TOP,
    dotOffset,
    hasBox,
    isOutlier,
    meanDiamondPath,
    plotGeometry,
} from './DotBoxPlot.helpers';

const stats = (overrides: Partial<DotBoxStats> = {}): DotBoxStats => ({
    n: 6,
    mean: 0.5,
    q1: 0.4,
    median: 0.5,
    q3: 0.6,
    lower: 0.3,
    upper: 0.7,
    points: [],
    ...overrides,
});

describe('plotGeometry', () => {
    it('maps scores onto the pixel range with 1 at the top and 0 at the bottom', () => {
        const { y } = plotGeometry(400, 2);
        expect(y(0)).toBe(PLOT_BOTTOM);
        expect(y(1)).toBe(PLOT_TOP);
        expect(y(0.5)).toBe((PLOT_BOTTOM + PLOT_TOP) / 2);
    });

    it('splits the width left of a 12px margin evenly between columns', () => {
        const { right, slot } = plotGeometry(400, 3);
        expect(right).toBe(388);
        expect(slot).toBe((388 - PLOT_LEFT) / 3);
    });

    it('caps the box width at 44 and otherwise uses 40% of the slot', () => {
        expect(plotGeometry(2000, 1).boxWidth).toBe(44);
        const { slot, boxWidth } = plotGeometry(200, 2);
        expect(boxWidth).toBe(slot * 0.4);
    });

    it('survives a zero width and no columns', () => {
        const { right, slot, boxWidth } = plotGeometry(0, 0);
        expect(right).toBe(PLOT_LEFT);
        expect(slot).toBe(0);
        expect(boxWidth).toBe(0);
    });
});

describe('box and outliers', () => {
    it('needs at least four scores for a box', () => {
        expect(hasBox(stats({ n: 3 }))).toBe(false);
        expect(hasBox(stats({ n: 4 }))).toBe(true);
    });

    it('flags scores outside the whiskers only when there is a box', () => {
        expect(isOutlier(stats(), 0.2)).toBe(true);
        expect(isOutlier(stats(), 0.8)).toBe(true);
        expect(isOutlier(stats(), 0.3)).toBe(false);
        expect(isOutlier(stats(), 0.7)).toBe(false);
        expect(isOutlier(stats({ n: 3 }), 0.2)).toBe(false);
    });
});

describe('dotOffset', () => {
    it('does not move a lone dot', () => {
        expect(dotOffset(0, 1, 40)).toBe(0);
    });

    it('spreads dots deterministically within 75% of the box width around the centre', () => {
        expect(dotOffset(0, 5, 40)).toBe(-30);
        expect(dotOffset(1, 5, 40)).toBeCloseTo((0.61803398875 - 0.5) * 60, 6);
        for (let i = 0; i < 50; i++) expect(Math.abs(dotOffset(i, 50, 40))).toBeLessThanOrEqual(30);
    });
});

describe('meanDiamondPath', () => {
    it('draws a diamond 6px tall and 5px wide on each side of the point', () => {
        expect(meanDiamondPath(10, 20)).toBe('M 10 14 L 15 20 L 10 26 L 5 20 Z');
    });
});
