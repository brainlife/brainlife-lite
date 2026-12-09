import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { dashboardQueries } from './dashboardQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
const base = import.meta.env.VITE_WAREHOUSE_API_URL;
beforeEach(() => {
    mocks.get.mockReset();
});

it('requests the summary', async () => {
    mocks.get.mockResolvedValue({ data: { version: 1 } });
    const result = await new QueryClient().fetchQuery(dashboardQueries.summary('p1'));
    expect(result).toEqual({ version: 1 });
    expect(mocks.get.mock.calls[0][0]).toBe(`${base}dashboard/p1/summary`);
});
it('resolves a 404 summary to null', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    expect(await new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).toBeNull();
});
it('throws other summary errors and does not retry a refusal', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 403 } });
    await expect(new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).rejects.toBeTruthy();
    expect(mocks.get).toHaveBeenCalledTimes(1);
});
it('retries the summary unless refused', () => {
    const retry = dashboardQueries.summary('p1').retry as (count: number, error: unknown) => boolean;
    expect(retry(0, { response: { status: 401 } })).toBe(false);
    expect(retry(0, { response: { status: 500 } })).toBe(true);
});
