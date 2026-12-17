import { QueryClient } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { protocolQueries } from './protocolQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
    mocks.get.mockResolvedValue({ data: { protocols: [] } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});
afterEach(() => {
    vi.unstubAllEnvs();
});

it('requests protocols of an organization', async () => {
    await new QueryClient().fetchQuery(protocolQueries.byOrganization('o1'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/protocol');
    expect(mocks.get.mock.calls[0][1].params).toEqual({ organization: 'o1' });
});
it('requests the protocols of a project, and the usable ones with entries', async () => {
    await new QueryClient().fetchQuery(protocolQueries.byProject('p1'));
    await new QueryClient().fetchQuery(protocolQueries.byProject('p1', { usable: true }));
    expect(mocks.get.mock.calls[0][1].params).toEqual({ project: 'p1' });
    expect(mocks.get.mock.calls[1][1].params).toEqual({ project: 'p1', usable: 'true' });
});
it('requests the current version, or a given one', async () => {
    await new QueryClient().fetchQuery(protocolQueries.detail('p1'));
    await new QueryClient().fetchQuery(protocolQueries.detail('p1', 2));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/protocol/p1');
    expect(mocks.get.mock.calls[0][1].params).toBeUndefined();
    expect(mocks.get.mock.calls[1][1].params).toEqual({ version: 2 });
});
it('requests a page of the projects using a protocol, without an empty search', async () => {
    await new QueryClient().fetchQuery(protocolQueries.projects('p1', { q: '  ', sort: 'older', skip: 25, limit: 25 }));
    await new QueryClient().fetchQuery(
        protocolQueries.projects('p1', { q: ' aging ', sort: 'name', skip: 0, limit: 50 })
    );
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/protocol/p1/projects');
    expect(mocks.get.mock.calls[0][1].params).toEqual({ q: undefined, sort: 'older', skip: 25, limit: 25 });
    expect(mocks.get.mock.calls[1][1].params).toEqual({ q: 'aging', sort: 'name', skip: 0, limit: 50 });
});
it('encodes ids in paths', async () => {
    await new QueryClient().fetchQuery(protocolQueries.detail('a/b?c'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/protocol/a%2Fb%3Fc');
});
it('keys every protocol query under protocol', () => {
    expect(protocolQueries.byOrganization('o').queryKey[0]).toBe('protocol');
    expect(protocolQueries.byProject('p').queryKey[0]).toBe('protocol');
    expect(protocolQueries.detail('p').queryKey[0]).toBe('protocol');
});
it.each([401, 403])('reads a refused (%i) protocol as null without retrying', async (status) => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status } });
    expect(await new QueryClient().fetchQuery(protocolQueries.detail('p1'))).toBeNull();
    expect(mocks.get).toHaveBeenCalledTimes(1);
});
it('throws other protocol errors', async () => {
    mocks.get.mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
    await expect(
        new QueryClient({ defaultOptions: { queries: { retryDelay: 0 } } }).fetchQuery(protocolQueries.detail('p1'))
    ).rejects.toBeTruthy();
});
it('throws a stale sign-in instead of reading it as not visible', async () => {
    mocks.get.mockRejectedValue({
        isAxiosError: true,
        response: { status: 401, data: { message: 'UnauthorizedError: No authorization token' } },
    });
    await expect(new QueryClient().fetchQuery(protocolQueries.detail('p1'))).rejects.toBeTruthy();
});
