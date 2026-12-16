import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import useCreateProtocol from './useCreateProtocol';

const mocks = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { post: mocks.post } }));
beforeEach(() => {
    mocks.post.mockReset();
    mocks.post.mockResolvedValue({ data: { _id: 'n1' } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it('posts an organization-owned protocol with an empty schema and refreshes protocol queries', async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useCreateProtocol(), { wrapper });
    const created = await act(() => result.current.mutateAsync({ organizationId: 'o1', name: 'Prisma', desc: 'd' }));
    expect(created).toEqual({ _id: 'n1' });
    expect(mocks.post).toHaveBeenCalledWith('https://wh.test/protocol', {
        owner: { kind: 'organization', id: 'o1' },
        name: 'Prisma',
        desc: 'd',
        schema: { name: 'Prisma', description: 'd', version: '1.0', authors: [], acquisitions: {} },
    });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['protocol'] });
});
