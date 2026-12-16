import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { complianceQueries } from './complianceQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});
afterEach(() => {
    vi.unstubAllEnvs();
});

it('requests the list with its filters', async () => {
    mocks.get.mockResolvedValue({ data: { count: 0, reports: [] } });
    await new QueryClient().fetchQuery(
        complianceQueries.list('p1', { latest: true, label: 'Baseline', status: 'flagged', limit: 10, skip: 20 })
    );
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/project/p1/compliance');
    expect(mocks.get.mock.calls[0][1].params).toEqual({
        latest: 'true',
        label: 'Baseline',
        status: 'flagged',
        limit: 10,
        skip: 20,
    });
});
it('sends no filters by default and encodes the project id', async () => {
    mocks.get.mockResolvedValue({ data: { count: 0, reports: [] } });
    await new QueryClient().fetchQuery(complianceQueries.list('a/b'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/project/a%2Fb/compliance');
    expect(mocks.get.mock.calls[0][1].params).toEqual({});
});
it('requests one report', async () => {
    mocks.get.mockResolvedValue({ data: { _id: 'r1' } });
    await new QueryClient().fetchQuery(complianceQueries.detail('p1', 'r1'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/compliance/r1');
});
it.each([401, 403])('reads a refused (%i) list or report as null without retrying', async (status) => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status } });
    expect(await new QueryClient().fetchQuery(complianceQueries.list('p1'))).toBeNull();
    expect(await new QueryClient().fetchQuery(complianceQueries.detail('p1', 'r1'))).toBeNull();
    expect(mocks.get).toHaveBeenCalledTimes(2);
});
it('throws other errors', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
    await expect(
        new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } }).fetchQuery(complianceQueries.list('p1'))
    ).rejects.toBeTruthy();
});
it('keys a report under its project so project invalidation covers it', () => {
    expect(complianceQueries.detail('p1', 'r1').queryKey.slice(0, 2)).toEqual(['compliance', 'p1']);
});
it('throws a stale sign-in instead of reading it as nothing to show', async () => {
    mocks.get.mockRejectedValue({
        isAxiosError: true,
        response: { status: 401, data: { message: 'UnauthorizedError: invalid signature' } },
    });
    await expect(new QueryClient().fetchQuery(complianceQueries.list('p1'))).rejects.toBeTruthy();
});
