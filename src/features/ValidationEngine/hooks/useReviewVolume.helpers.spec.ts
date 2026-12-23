import { describe, expect, it } from 'vitest';
import { agreementLabels, crosshairAxis } from './useReviewVolume.helpers';

describe('agreementLabels', () => {
    it('labels background, overlap, prediction only and reference only voxels', () => {
        const labels = agreementLabels(new Uint8Array([0, 1, 1, 0]), new Uint8Array([0, 1, 0, 1]));
        expect([...labels]).toEqual([0, 1, 2, 3]);
    });
});

describe('crosshairAxis', () => {
    it.each([
        [0, 2],
        [1, 1],
        [2, 0],
        [3, 0],
    ])('moves orientation %i along crosshair axis %i', (orientation, axis) => {
        expect(crosshairAxis(orientation)).toBe(axis);
    });
});
