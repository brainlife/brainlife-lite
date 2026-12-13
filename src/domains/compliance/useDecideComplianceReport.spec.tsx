import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { complianceQueries } from './complianceQueries';
import useDecideComplianceReport from './useDecideComplianceReport';

const mocks = vi.hoisted(() => ({ put: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { put: mocks.put } }));
beforeEach(() => {
    mocks.put.mockReset();
    mocks.put.mockResolvedValue({ data: { _id: 'r1' } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it('puts status and note and invalidates the project list', async () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, 'invalidateQueries');
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useDecideComplianceReport('p1'), { wrapper });
    await act(() => result.current.mutateAsync({ reportId: 'r1', status: 'accepted', note: 'ok' }));
    expect(mocks.put).toHaveBeenCalledWith('https://wh.test/compliance/r1', { status: 'accepted', note: 'ok' });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['compliance', 'p1'] });
    const detailKey = complianceQueries.detail('p1', 'r1').queryKey;
    expect(detailKey.slice(0, 2)).toEqual(['compliance', 'p1']);
    client.setQueryData(detailKey, { _id: 'r1' });
    await client.invalidateQueries({ queryKey: ['compliance', 'p1'] });
    expect(client.getQueryState(detailKey)?.isInvalidated).toBe(true);
});
