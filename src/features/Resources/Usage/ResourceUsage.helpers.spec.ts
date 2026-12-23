import { describe, expect, it } from 'vitest';
import { buildProjectUsageRows, hasAnyUsage, toUsageSamples } from './ResourceUsage.helpers';

const HOUR_MS = 60 * 60 * 1000;

describe('toUsageSamples', () => {
    it('turns unix seconds into dates and drops broken points', () => {
        const samples = toUsageSamples([
            [1700000000, 1.5],
            [Number.NaN, 2],
        ]);
        expect(samples).toEqual([{ date: new Date(1700000000 * 1000), runningJobs: 1.5 }]);
    });
});

describe('hasAnyUsage', () => {
    it('is false when every window is zero', () => {
        expect(hasAnyUsage(toUsageSamples([[1, 0]]))).toBe(false);
        expect(hasAnyUsage(toUsageSamples([]))).toBe(false);
        expect(hasAnyUsage(toUsageSamples([[1, 0.3]]))).toBe(true);
    });
});

describe('buildProjectUsageRows', () => {
    const project = { _id: 'p1', name: 'Project One', group_id: 11, access: 'public' as const };

    it('lists projects over 10 hours, largest first, with the classic numbers', () => {
        const { rows, hiddenCount } = buildProjectUsageRows(
            {
                projects: [
                    { _id: 11, count: 40, total_walltime: 12 * HOUR_MS },
                    { _id: 12, count: 5, total_walltime: 2 * HOUR_MS },
                    { _id: 13, count: 300, total_walltime: 120 * HOUR_MS },
                ],
            },
            [project]
        );
        expect(rows.map((row) => [row.groupId, row.hours, row.jobs])).toEqual([
            [13, 120, 300],
            [11, 12, 40],
        ]);
        expect(rows[1].project).toBe(project);
        expect(rows[0].project).toBeUndefined();
        expect(hiddenCount).toBe(1);
    });

    it('handles a resource without project stats', () => {
        expect(buildProjectUsageRows(undefined, undefined)).toEqual({ rows: [], hiddenCount: 0 });
    });
});
