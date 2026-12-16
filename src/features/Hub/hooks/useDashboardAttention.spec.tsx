import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useDashboardAttention from './useDashboardAttention';

const failure = { service: 'org/app', groupId: 42, count: 1, lastFailed: new Date().toISOString() };
const projectState = vi.hoisted(() => ({
    value: { sub: 'u1', memberProjects: [] as unknown[], projects: [] as unknown[], isLoading: false },
}));

vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => projectState.value }));
vi.mock('@/domains/task/useDashboardRuns', () => ({
    default: () => ({ failures: [failure], isLoading: false, isReady: true }),
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery: () => ({ data: undefined, isLoading: false }),
}));

const project = { _id: 'p1', name: 'Shared', group_id: 42, user_id: 'o' } as never;

describe('useDashboardAttention', () => {
    it('names the project in a failure on the Hub', () => {
        projectState.value = { sub: 'u1', memberProjects: [], projects: [project], isLoading: false };
        const { result } = renderHook(() => useDashboardAttention('viewer'));
        expect(result.current.items[0].detail).toMatch(/^Shared · /);
    });

    it('leaves the project name out of a failure on a project', () => {
        projectState.value = { sub: 'u1', memberProjects: [], projects: [project], isLoading: false };
        const { result } = renderHook(() => useDashboardAttention('viewer', { project }));
        expect(result.current.items[0].detail).not.toContain('Shared');
    });

    it('asks a project member to accept its data agreement, in words for that project', () => {
        const agreement = { ...(project as object), agreements: [{ _id: 'a1' }] } as never;
        projectState.value = { sub: 'u1', memberProjects: [agreement], projects: [agreement], isLoading: false };
        const { result } = renderHook(() => useDashboardAttention('viewer', { project: agreement }));
        expect(result.current.items.map((item) => item.detail)).toContain('Required to access this project’s data');
    });
});
