import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { IProject } from '@/domains/project/Project.model';
import ProjectStatTiles from './ProjectStatTiles';

const tiles = vi.hoisted(() => [] as { label: string; value: unknown; trend?: number[] }[]);

vi.mock('@/ui/StatTile', () => ({
    default: (props: { label: string; value: unknown; trend?: number[] }) => {
        tiles.push(props);
        return null;
    },
}));
vi.mock('@/features/Hub/hooks/useDashboardDatatypes', () => ({
    default: () => ({ totals: [], nameOf: () => '' }),
}));
vi.mock('@/features/Hub/hooks/useDashboardRuns', () => ({
    default: () => ({
        isLoading: false,
        isError: false,
        bidsAppRuns: 0,
        last30: {
            finished: 3,
            failed: 1,
            successRate: 75,
            computeHours: 5,
            previousRuns: 0,
            previousComputeHours: 0,
            dailyRuns: [1, 3],
            dailyHours: [2, 3],
        },
    }),
}));

const scope = { project: { _id: 'p', stats: { datasets: {} } } as unknown as IProject };
const tile = (label: string) => tiles.find((t) => t.label === label);

describe('ProjectStatTiles', () => {
    it('shows no trend for runs and compute when runs are not available', () => {
        tiles.length = 0;
        render(<ProjectStatTiles userId="viewer" scope={scope} summary={null} runsVisible={false} />);
        expect(tile('Runs, last 30 days')).toMatchObject({ value: '—', trend: undefined });
        expect(tile('Compute used, last 30 days')).toMatchObject({ value: '—', trend: undefined });
    });

    it('shows the trends when the viewer can see the runs', () => {
        tiles.length = 0;
        render(<ProjectStatTiles userId="viewer" scope={scope} summary={null} runsVisible />);
        expect(tile('Runs, last 30 days')?.trend).toEqual([1, 3]);
        expect(tile('Compute used, last 30 days')?.trend).toEqual([2, 3]);
    });
});
