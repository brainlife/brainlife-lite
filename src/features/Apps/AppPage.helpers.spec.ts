import { describe, expect, it } from 'vitest';
import { getViolinPath, toMonthlyUsageCsv } from './AppPage.helpers';

describe('toMonthlyUsageCsv', () => {
    it('writes a header and one row per month', () => {
        expect(
            toMonthlyUsageCsv([
                { month: '2024-01', runs: 2, users: 1 },
                { month: '2024-02', runs: 0, users: 0 },
            ])
        ).toBe('month,runs,users\n2024-01,2,1\n2024-02,0,0\n');
    });
});

describe('getViolinPath', () => {
    it('is empty when there is nothing to draw', () => {
        expect(getViolinPath([], 100, 100)).toBe('');
        expect(getViolinPath([0, 0], 100, 100)).toBe('');
    });

    it('spans the full width at the peak and is mirrored around the center', () => {
        const path = getViolinPath([1, 4, 2], 100, 40);
        const xs = [...path.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((match) => Number(match[1]));
        expect(path.startsWith('M50,0')).toBe(true);
        expect(path.endsWith('Z')).toBe(true);
        expect(Math.max(...xs)).toBeCloseTo(100, 0);
        expect(Math.min(...xs)).toBeCloseTo(0, 0);
    });

    it('puts the newest value at the top', () => {
        // newest (last) value is the peak, so the widest point sits at y = 0 side
        const path = getViolinPath([0, 0, 10], 100, 20);
        expect(path).toContain('100,0');
    });
});
