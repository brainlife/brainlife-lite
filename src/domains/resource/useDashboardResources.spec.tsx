import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useDashboardResources from './useDashboardResources';

const runsState = vi.hoisted(() => ({
    value: { resourceRuns: [{ resourceId: 'r1', weekly: [1, 2], running: 0 }], isReady: true },
}));

vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => ({ projects: [], isLoading: false }) }));
vi.mock('@/domains/task/useDashboardRuns', () => ({ default: () => runsState.value }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery: () => ({
        data: {
            resources: [
                {
                    _id: 'r1',
                    stats: {
                        recent_job_counts: [
                            ['w1', 8],
                            ['w2', 9],
                        ],
                    },
                },
                { _id: 'r2' },
            ],
        },
        isLoading: false,
    }),
}));

const project = { _id: 'p1', group_id: 42 } as never;

describe('useDashboardResources trends', () => {
    it("on the Hub, are each resource's recent job counts", () => {
        const { result } = renderHook(() => useDashboardResources('viewer'));
        expect(result.current.trends.get('r1')).toEqual([8, 9]);
        expect(result.current.trends.get('r2')).toEqual([]);
    });

    it("on a project, are the project's weekly runs per resource", () => {
        const { result } = renderHook(() => useDashboardResources('viewer', { project }));
        expect([...result.current.trends]).toEqual([['r1', [1, 2]]]);
    });

    it('on a project, is not ready until the runs are', () => {
        runsState.value = { ...runsState.value, isReady: false };
        const { result } = renderHook(() => useDashboardResources('viewer', { project }));
        expect(result.current.isReady).toBe(false);
    });
});
