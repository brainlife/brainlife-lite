import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useProjectPrivileges from './useProjectPrivileges';

const useQuery = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useQuery,
}));

const project = { admins: ['a1'], members: ['m1'], guests: ['g1'], access: 'private', listed: false };

function renderPrivileges(userId: string | undefined) {
    useQuery.mockReturnValue({ data: project, isLoading: false });
    return renderHook(() => useProjectPrivileges('p1', userId)).result.current;
}

describe('useProjectPrivileges', () => {
    it('marks an admin', () => {
        const privileges = renderPrivileges('a1');
        expect(privileges).toMatchObject({ isAdmin: true, isMember: false, isGuest: false, canEdit: true });
    });

    it('marks a member', () => {
        const privileges = renderPrivileges('m1');
        expect(privileges).toMatchObject({ isAdmin: false, isMember: true, isGuest: false, canEdit: true });
    });

    it('marks a guest, who cannot edit', () => {
        const privileges = renderPrivileges('g1');
        expect(privileges).toMatchObject({ isAdmin: false, isMember: false, isGuest: true, canEdit: false });
    });

    it('gives a stranger no roles', () => {
        const privileges = renderPrivileges('other');
        expect(privileges).toMatchObject({ isAdmin: false, isMember: false, isGuest: false, canEdit: false });
    });

    it('gives no roles without a user id', () => {
        const privileges = renderPrivileges(undefined);
        expect(privileges).toMatchObject({ isAdmin: false, isMember: false, isGuest: false, canEdit: false });
    });

    it.each([
        ['public', { access: 'public', listed: true }],
        ['public', { access: 'public', listed: false }],
        ['listed', { access: 'private', listed: true }],
        ['private', { access: 'private', listed: false }],
        ['private', undefined],
    ])('reports %s access for %o', (projectAccess, data) => {
        useQuery.mockReturnValue({ data, isLoading: false });
        expect(renderHook(() => useProjectPrivileges('p1', undefined)).result.current.projectAccess).toBe(
            projectAccess
        );
    });
});
