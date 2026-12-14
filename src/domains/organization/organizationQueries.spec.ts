import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { organizationQueries } from './organizationQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
    vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.test/');
});

it('lists organizations from the auth API', async () => {
    mocks.get.mockResolvedValue({ data: [{ _id: 'o1', name: 'Lab', kind: 'lab' }] });
    const data = await new QueryClient().fetchQuery(organizationQueries.list());
    expect(data).toEqual([{ _id: 'o1', name: 'Lab', kind: 'lab' }]);
    expect(mocks.get.mock.calls[0][0]).toBe('https://auth.test/organization');
});

it('reads one organization by encoded id and stays off without an id', async () => {
    mocks.get.mockResolvedValue({ data: { _id: 'c1', name: 'Center', kind: 'center' } });
    await new QueryClient().fetchQuery(organizationQueries.detail('c1'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://auth.test/organization/c1');
    expect(organizationQueries.detail(null).enabled).toBe(false);
});

it('reads the roll-up summary from warehouse, by encoded id', async () => {
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
    mocks.get.mockResolvedValue({ data: { rows: [] } });
    await new QueryClient().fetchQuery(organizationQueries.summary('a/b'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/organization/a%2Fb/summary');
    expect(organizationQueries.summary('').enabled).toBe(false);
});
