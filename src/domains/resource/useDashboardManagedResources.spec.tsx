import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useDashboardManagedResources from './useDashboardManagedResources';

const resourceList = vi.hoisted(() => ({
    resources: [] as unknown[],
}));
const runsState = vi.hoisted(() => ({
    value: { resourceRuns: [] as unknown[], isReady: true, isLoading: false },
}));

vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => ({ sub: 'viewer' }) }));
vi.mock('@/domains/task/useDashboardRuns', () => ({ default: () => runsState.value }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery: () => ({ data: { resources: resourceList.resources }, isLoading: false }),
}));

const project = {
    _id: 'p1',
    group_id: 42,
    stats: { resources: [{ resource_id: 'public', name: 'Public', total_walltime: 1, count: 5 }] },
} as never;

describe('useDashboardManagedResources', () => {
    it("on a project, lists the project's resources with its jobs, running and weekly trend, and the viewer's role", () => {
        resourceList.resources = [
            { _id: 'owned', name: 'Owned', user_id: 'viewer', gids: [42] },
            { _id: 'admined', name: 'Admined', user_id: 'other', admins: ['viewer'], gids: [42] },
            { _id: 'public', name: 'Public', user_id: 'other', gids: [] },
            { _id: 'unrelated', name: 'Unrelated', user_id: 'other', gids: [7] },
        ];
        runsState.value = {
            resourceRuns: [{ resourceId: 'public', weekly: [0, 2], running: 1 }],
            isReady: true,
            isLoading: false,
        };
        const { result } = renderHook(() => useDashboardManagedResources('viewer', { project }));
        expect(
            result.current.resources.map(({ resource, role, jobs, running, trend }) => [
                resource._id,
                role,
                jobs,
                running,
                trend,
            ])
        ).toEqual([
            ['public', 'user', 5, 1, [0, 2]],
            ['admined', 'admin', 0, 0, []],
            ['owned', 'owner', 0, 0, []],
        ]);
    });

    it('on a project, is not ready until the runs are', () => {
        runsState.value = { resourceRuns: [], isReady: false, isLoading: false };
        const { result } = renderHook(() => useDashboardManagedResources('viewer', { project }));
        expect(result.current.isReady).toBe(false);
    });

    it('on a project, is loading while the runs are, so running counts never show 0 before they arrive', () => {
        runsState.value = { resourceRuns: [], isReady: false, isLoading: true };
        const { result } = renderHook(() => useDashboardManagedResources('viewer', { project }));
        expect(result.current.isLoading).toBe(true);
    });

    it("on the Hub, lists the viewer's own resources with the totals and recent job counts the resource record holds", () => {
        resourceList.resources = [
            {
                _id: 'owned',
                name: 'Owned',
                user_id: 'viewer',
                stats: {
                    total: { finished: 3, failed: 1, running: 2 },
                    recent_job_counts: [
                        ['w1', 4],
                        ['w2', 6],
                    ],
                },
            },
            { _id: 'other', name: 'Other', user_id: 'other' },
        ];
        runsState.value = { resourceRuns: [], isReady: false, isLoading: true };
        const { result } = renderHook(() => useDashboardManagedResources('viewer'));
        expect(
            result.current.resources.map(({ resource, role, jobs, running, trend }) => [
                resource._id,
                role,
                jobs,
                running,
                trend,
            ])
        ).toEqual([['owned', 'owner', 4, 2, [4, 6]]]);
        expect(result.current.isReady).toBe(true);
        expect(result.current.isLoading).toBe(false);
    });
});
