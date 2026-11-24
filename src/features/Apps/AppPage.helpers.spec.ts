import { describe, expect, it } from 'vitest';
import { fillMonthlyUsage, getViolinPath, toMonthlyUsageCsv } from './AppPage.helpers';

describe('fillMonthlyUsage', () => {
    const now = new Date('2024-04-15T12:00:00Z');

    it('starts at the app creation month and fills empty months with zero', () => {
        const usage = [
            { month: '2024-01', runs: 2, users: 1 },
            { month: '2024-03', runs: 5, users: 2 },
        ];
        expect(fillMonthlyUsage(usage, '2023-12-20T00:00:00Z', now)).toEqual([
            { month: '2023-12', runs: 0, users: 0 },
            { month: '2024-01', runs: 2, users: 1 },
            { month: '2024-02', runs: 0, users: 0 },
            { month: '2024-03', runs: 5, users: 2 },
            { month: '2024-04', runs: 0, users: 0 },
        ]);
    });

    it('starts at the first month with usage when that is earlier than the creation date', () => {
        const months = fillMonthlyUsage([{ month: '2023-11', runs: 1, users: 1 }], '2024-02-01T00:00:00Z', now);
        expect(months.map((m) => m.month)).toEqual(['2023-11', '2023-12', '2024-01', '2024-02', '2024-03', '2024-04']);
    });

    it('returns nothing without a start month, or when the start is in the future', () => {
        expect(fillMonthlyUsage([], undefined, now)).toEqual([]);
        expect(fillMonthlyUsage([], 'not a date', now)).toEqual([]);
        expect(fillMonthlyUsage([], '2025-01-01T00:00:00Z', now)).toEqual([]);
    });
});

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
