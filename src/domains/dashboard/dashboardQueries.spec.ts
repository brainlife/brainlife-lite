import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { dashboardQueries } from './dashboardQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});
afterEach(() => {
    vi.unstubAllEnvs();
});

it('requests the summary', async () => {
    mocks.get.mockResolvedValue({ data: { version: 1 } });
    const result = await new QueryClient().fetchQuery(dashboardQueries.summary('p1'));
    expect(result).toEqual({ version: 1 });
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/dashboard/p1/summary');
});
it('encodes the project id in the summary path', async () => {
    mocks.get.mockResolvedValue({ data: { version: 1 } });
    await new QueryClient().fetchQuery(dashboardQueries.summary('a/b?c'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/dashboard/a%2Fb%3Fc/summary');
});
it('resolves a 404 summary to null', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    expect(await new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).toBeNull();
});
it.each([401, 403])('resolves a refused (%i) summary to null without retrying', async (status) => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status } });
    expect(await new QueryClient().fetchQuery(dashboardQueries.summary('p1'))).toBeNull();
    expect(mocks.get).toHaveBeenCalledTimes(1);
});
it('throws other summary errors', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
    await expect(
        new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } }).fetchQuery(dashboardQueries.summary('p1'))
    ).rejects.toBeTruthy();
});
it('retries the summary unless refused', () => {
    const retry = dashboardQueries.summary('p1').retry as (count: number, error: unknown) => boolean;
    expect(retry(0, { response: { status: 401 } })).toBe(false);
    expect(retry(0, { response: { status: 500 } })).toBe(true);
});
