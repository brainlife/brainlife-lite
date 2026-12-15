import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { projectQueries } from '@/domains/project/projectQueries';
import useSetProjectProtocols from './useSetProjectProtocols';

const mocks = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { put: mocks.put } }));
beforeEach(() => {
    mocks.put.mockReset();
    mocks.put.mockResolvedValue({ data: { protocols: [] } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

function setup() {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { spy, ...renderHook(() => useSetProjectProtocols('p1'), { wrapper }) };
}

it('sends the list and invalidates project, protocol and compliance queries', async () => {
    const { result, spy } = setup();
    const list = [{ label: 'Baseline', protocol: 'x1', version: 2 }];
    await act(() => result.current.mutateAsync(list));
    expect(mocks.put).toHaveBeenCalledWith('https://wh.test/project/p1/protocols', { protocols: list });
    const keys = spy.mock.calls.map((c) => c[0]?.queryKey);
    expect(keys).toContainEqual(projectQueries.detail('p1').queryKey);
    expect(keys).toContainEqual(['protocol']);
    expect(keys).toContainEqual(['compliance', 'p1']);
});
it('sends an empty list to clear', async () => {
    const { result } = setup();
    await act(() => result.current.mutateAsync([]));
    expect(mocks.put.mock.calls[0][1]).toEqual({ protocols: [] });
});
