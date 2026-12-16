import { describe, expect, it } from 'vitest';
import { computeVisibleCounts, countFullyFittingItems } from './Datatype.helpers';

describe('countFullyFittingItems', () => {
    it('counts every item when all fit without an overflow marker', () => {
        expect(countFullyFittingItems([10, 10], 20, 5)).toBe(2);
    });

    it('reserves room for the overflow marker while more items remain', () => {
        expect(countFullyFittingItems([10, 10, 10], 25, 8)).toBe(1);
    });

    it('returns zero when nothing fits', () => {
        expect(countFullyFittingItems([30], 10, 5)).toBe(0);
    });
});

describe('computeVisibleCounts', () => {
    const base = {
        tagTotal: 2,
        annotationTotal: 2,
        availableWidth: 100,
        tagWidths: [40, 40],
        annotationWidths: [30, 30],
        tagOverflowWidth: 10,
        annotationOverflowWidth: 10,
        chromeWidth: 5,
        hasAnnotations: true,
    };

    it('hides everything when there is no room', () => {
        expect(computeVisibleCounts({ ...base, availableWidth: 0 })).toEqual({ tagCount: 0, annotationCount: 0 });
    });

    it('shows everything when it all fits', () => {
        expect(computeVisibleCounts({ ...base, availableWidth: 200 })).toEqual({ tagCount: 2, annotationCount: 2 });
    });

    it('gives tags first claim and annotations the leftover width', () => {
        expect(computeVisibleCounts(base)).toEqual({ tagCount: 2, annotationCount: 0 });
        expect(computeVisibleCounts({ ...base, availableWidth: 120 })).toEqual({ tagCount: 2, annotationCount: 0 });
        expect(computeVisibleCounts({ ...base, availableWidth: 140 })).toEqual({ tagCount: 2, annotationCount: 1 });
    });

    it('returns the real item counts when the measured nodes are fewer than the items', () => {
        expect(
            computeVisibleCounts({
                ...base,
                availableWidth: 500,
                tagWidths: [40],
                annotationWidths: [30],
                tagTotal: 2,
                annotationTotal: 2,
            })
        ).toEqual({ tagCount: 2, annotationCount: 2 });
    });

    it('ignores annotations when there are none', () => {
        expect(
            computeVisibleCounts({
                ...base,
                hasAnnotations: false,
                annotationTotal: 0,
                annotationWidths: [],
                availableWidth: 60,
            })
        ).toEqual({
            tagCount: 1,
            annotationCount: 0,
        });
    });

    // A narrow trailing tag is smaller than the overflow marker, so only the fits-everything branch keeps both tags.
    const narrowTail = {
        ...base,
        hasAnnotations: false,
        tagTotal: 2,
        annotationTotal: 0,
        tagWidths: [40, 5],
        annotationWidths: [],
        tagOverflowWidth: 28,
    };

    it('treats an exact fit as fitting', () => {
        expect(computeVisibleCounts({ ...narrowTail, availableWidth: 45 })).toEqual({
            tagCount: 2,
            annotationCount: 0,
        });
        expect(computeVisibleCounts({ ...narrowTail, availableWidth: 44 })).toEqual({
            tagCount: 0,
            annotationCount: 0,
        });
    });

    it('leaves chrome width out of the fit check when there are no annotations', () => {
        expect(computeVisibleCounts({ ...narrowTail, chromeWidth: 100, availableWidth: 45 })).toEqual({
            tagCount: 2,
            annotationCount: 0,
        });
    });
});
