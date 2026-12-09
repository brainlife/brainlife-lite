import { renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import useDownloadAccess from './useDownloadAccess';

const auth = vi.hoisted(() => ({ jwt: 'jwt' as string | undefined }));
const privileges = vi.hoisted(() => ({
    value: { isAdmin: false, isMember: false, isGuest: false, projectAccess: 'private' } as Record<string, unknown>,
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth }) }));
vi.mock('@/hooks/useProjectPrivileges', () => ({ default: () => privileges.value }));

beforeEach(() => {
    auth.jwt = 'jwt';
    privileges.value = { isAdmin: false, isMember: false, isGuest: false, projectAccess: 'private' };
});

it('tells logged-out users to log in', () => {
    auth.jwt = undefined;
    expect(readAccess()).toEqual({ canDownload: false, disabledReason: 'Log in to download' });
});
it('denies a non-public project to a user with no role', () => {
    expect(readAccess()).toEqual({
        canDownload: false,
        disabledReason: "You don't have access to download this data",
    });
});
it.each(['isAdmin', 'isMember', 'isGuest'])('allows a private project for %s', (role) => {
    privileges.value = { ...privileges.value, [role]: true };
    expect(readAccess().canDownload).toBe(true);
});
it('allows a public project for any signed-in user', () => {
    privileges.value = { ...privileges.value, projectAccess: 'public' };
    expect(readAccess().canDownload).toBe(true);
});

function readAccess() {
    return renderHook(() => useDownloadAccess('project')).result.current;
}
