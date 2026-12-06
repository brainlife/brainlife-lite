import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useDashboardProjects from './useDashboardProjects';

const authState = vi.hoisted(() => ({ sub: undefined as string | undefined }));
const useQuery = vi.hoisted(() => vi.fn(() => ({ data: undefined, isLoading: false, isError: false })));

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ auth: authState.sub ? { payload: { sub: authState.sub } } : null }),
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery,
}));

const enabledFlags = () => useQuery.mock.calls.map((call) => (call as unknown as [{ enabled?: boolean }])[0].enabled);

afterEach(() => useQuery.mockClear());

describe('useDashboardProjects', () => {
    it("loads the signed-in user's projects on the Hub", () => {
        authState.sub = 'u1';
        renderHook(() => useDashboardProjects());
        expect(enabledFlags().every((flag) => flag === true)).toBe(true);
    });

    it('asks for nothing on the Hub while signed out', () => {
        authState.sub = undefined;
        renderHook(() => useDashboardProjects());
        expect(enabledFlags().every((flag) => flag === false)).toBe(true);
    });

    it('never loads the project list with a project scope', () => {
        authState.sub = 'u1';
        const project = { _id: 'p1', group_id: 42, members: ['u1'], admins: [], guests: [], user_id: 'o' } as never;
        const { result } = renderHook(() => useDashboardProjects({ project }));
        expect(enabledFlags().every((flag) => flag === false)).toBe(true);
        expect(result.current.projects).toEqual([project]);
        expect(result.current.memberProjects).toEqual([project]);
    });
});
