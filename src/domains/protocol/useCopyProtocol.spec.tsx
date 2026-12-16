import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import useCopyProtocol from './useCopyProtocol';

const mocks = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { post: mocks.post } }));
beforeEach(() => {
    mocks.post.mockReset();
    mocks.post.mockResolvedValue({ data: { _id: 'n1' } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it('posts the owner and invalidates protocol queries', async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useCopyProtocol(), { wrapper });
    const owner = { kind: 'organization' as const, id: 'o1' };
    await act(() => result.current.mutateAsync({ protocolId: 'a/b', owner }));
    expect(mocks.post).toHaveBeenCalledWith('https://wh.test/protocol/a%2Fb/copy', { owner });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['protocol'] });
});

it('sends the new name when given', async () => {
    const client = new QueryClient();
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useCopyProtocol(), { wrapper });
    const owner = { kind: 'organization' as const, id: 'o1' };
    await act(() => result.current.mutateAsync({ protocolId: 'p', owner, name: 'Prisma (lab copy)' }));
    expect(mocks.post).toHaveBeenCalledWith('https://wh.test/protocol/p/copy', { owner, name: 'Prisma (lab copy)' });
});
