import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useDashboardProjects from './useDashboardProjects';

const useQuery = vi.hoisted(() => vi.fn(() => ({ data: undefined, isLoading: false, isError: false })));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery,
}));

const enabledFlags = () => useQuery.mock.calls.map((call) => (call as unknown as [{ enabled?: boolean }])[0].enabled);

afterEach(() => useQuery.mockClear());

describe('useDashboardProjects', () => {
    it("loads the signed-in user's projects on the Hub", () => {
        renderHook(() => useDashboardProjects('u1'));
        expect(enabledFlags().every((flag) => flag === true)).toBe(true);
    });

    it('asks for nothing on the Hub while signed out', () => {
        renderHook(() => useDashboardProjects(undefined));
        expect(enabledFlags().every((flag) => flag === false)).toBe(true);
    });

    it('never loads the project list with a project scope', () => {
        const project = { _id: 'p1', group_id: 42, members: ['u1'], admins: [], guests: [], user_id: 'o' } as never;
        const { result } = renderHook(() => useDashboardProjects('u1', { project }));
        expect(enabledFlags().every((flag) => flag === false)).toBe(true);
        expect(result.current.projects).toEqual([project]);
        expect(result.current.memberProjects).toEqual([project]);
    });
});
