import { describe, expect, it } from 'vitest';
import { getVisibleItemCount, getVisibleWrappedItemCount, OverflowItemSize } from './OverflowItems.helpers';

const gap = 4;
const overflowWidthByHiddenCount = [0, 28, 32, 36];

describe('getVisibleItemCount', () => {
    it('shows every label when they fit without an overflow chip', () => {
        expect(getVisibleItemCount([50, 50, 50], 158, gap, overflowWidthByHiddenCount)).toBe(3);
    });

    it('hides the last label when the overflow chip is what no longer fits', () => {
        expect(getVisibleItemCount([50, 50, 50], 154, gap, overflowWidthByHiddenCount)).toBe(2);
    });

    it('drops another label when the row gets narrower', () => {
        expect(getVisibleItemCount([50, 50, 50], 100, gap, overflowWidthByHiddenCount)).toBe(1);
    });

    it('shows only the overflow chip when no label fits beside it', () => {
        expect(getVisibleItemCount([50, 50, 50], 40, gap, overflowWidthByHiddenCount)).toBe(0);
    });

    it('shows another label when the row is wide enough for it beside the overflow chip', () => {
        const labelWidths = [40, 40, 80];
        expect(getVisibleItemCount(labelWidths, 112, gap, overflowWidthByHiddenCount)).toBe(1);
        expect(getVisibleItemCount(labelWidths, 120, gap, overflowWidthByHiddenCount)).toBe(2);
    });

    it('returns zero when there is no width or no labels', () => {
        expect(getVisibleItemCount([50], 0, gap, overflowWidthByHiddenCount)).toBe(0);
        expect(getVisibleItemCount([], 200, gap, overflowWidthByHiddenCount)).toBe(0);
    });
});

const chipHeight = 20;
const overflowSizeByHiddenCount: OverflowItemSize[] = [
    { width: 0, height: 0 },
    { width: 28, height: chipHeight },
    { width: 32, height: chipHeight },
    { width: 36, height: chipHeight },
    { width: 40, height: chipHeight },
    { width: 44, height: chipHeight },
];

function item(width: number, height = chipHeight): OverflowItemSize {
    return { width, height };
}

describe('getVisibleWrappedItemCount', () => {
    it('shows every item when they fit on one line', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(40), item(40), item(40)],
                200,
                chipHeight,
                gap,
                gap,
                overflowSizeByHiddenCount
            )
        ).toBe(3);
    });

    it('wraps onto a second line when the row is full', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(40), item(40), item(40)],
                100,
                chipHeight * 2 + gap,
                gap,
                gap,
                overflowSizeByHiddenCount
            )
        ).toBe(3);
    });

    it('hides items once the next line would pass the available height', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(40), item(40), item(40), item(40), item(40)],
                100,
                chipHeight * 2 + gap,
                gap,
                gap,
                overflowSizeByHiddenCount
            )
        ).toBe(3);
    });

    it('keeps the overflow chip on the last allowed line', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(50), item(50), item(50)],
                120,
                chipHeight,
                gap,
                gap,
                overflowSizeByHiddenCount
            )
        ).toBe(1);
    });

    it('stops after maxLines even when the container is tall', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(40), item(40), item(40), item(40)],
                100,
                400,
                gap,
                gap,
                overflowSizeByHiddenCount,
                1
            )
        ).toBe(1);
    });

    it('gives an item wider than the row its own line', () => {
        expect(
            getVisibleWrappedItemCount(
                [item(140), item(140)],
                100,
                chipHeight * 2 + gap,
                gap,
                gap,
                overflowSizeByHiddenCount
            )
        ).toBe(2);
    });

    it('returns zero when there is no space or no items', () => {
        expect(getVisibleWrappedItemCount([item(40)], 0, 40, gap, gap, overflowSizeByHiddenCount)).toBe(0);
        expect(getVisibleWrappedItemCount([item(40)], 100, 0, gap, gap, overflowSizeByHiddenCount)).toBe(0);
        expect(getVisibleWrappedItemCount([], 100, 40, gap, gap, overflowSizeByHiddenCount)).toBe(0);
    });
});
