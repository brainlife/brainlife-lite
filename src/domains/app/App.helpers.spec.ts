import { describe, expect, it } from 'vitest';
import { fillMonthlyUsage } from './App.helpers';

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
