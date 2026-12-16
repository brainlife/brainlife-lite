import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import useUpdateProtocol from './useUpdateProtocol';

const mocks = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { put: mocks.put } }));
beforeEach(() => {
    mocks.put.mockReset();
    mocks.put.mockResolvedValue({ data: { _id: 'a/b' } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it('puts only the given fields and refreshes protocol queries', async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useUpdateProtocol(), { wrapper });
    await act(() => result.current.mutateAsync({ protocolId: 'a/b', name: 'New' }));
    expect(mocks.put).toHaveBeenCalledWith('https://wh.test/protocol/a%2Fb', { name: 'New' });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['protocol'] });
});
