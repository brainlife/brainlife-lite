import { describe, expect, it } from 'vitest';
import { metricUnit } from './enginePresentation';

describe('metricUnit', () => {
    it.each([
        ['tp', 'voxels'],
        ['fn', 'voxels'],
        ['reference_voxels', 'voxels'],
        ['dice', '0–1'],
        ['fpr', '0–1'],
        ['tp_fraction', '0–1'],
        ['mystery', '—'],
    ])('shows the unit of %s as %s', (key, unit) => {
        expect(metricUnit(key)).toBe(unit);
    });
});
