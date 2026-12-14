import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { expect, it, vi } from 'vitest';
import useProjectPrivileges from './useProjectPrivileges';

const authState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));

function privileges(payload: object) {
    authState.value = { auth: { payload } };
    const client = new QueryClient();
    client.setQueryData(['projects', 'details', 'p'], { _id: 'p', admins: ['2'], members: [], guests: [] });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return renderHook(() => useProjectPrivileges('p'), { wrapper }).result.current;
}

it('flags a platform administrator without making them a project admin', () => {
    const result = privileges({ sub: 1, scopes: { warehouse: ['admin'] } });
    expect(result.isPlatformAdmin).toBe(true);
    expect(result.isAdmin).toBe(false);
});

it('does not flag an ordinary user', () => {
    expect(privileges({ sub: 2, scopes: { warehouse: ['user'] } })).toMatchObject({
        isPlatformAdmin: false,
        isAdmin: true,
    });
});
