import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { organizationQueries, withSummaryDefaults } from './organizationQueries';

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
    mocks.get.mockResolvedValue({ data: { rows: [], totals: {}, apps: [] } });
    await new QueryClient().fetchQuery(organizationQueries.summary('a/b'));
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/organization/a%2Fb/summary');
    expect(organizationQueries.summary('').enabled).toBe(false);
});

it('fills the fields an older warehouse does not send with zeros', () => {
    const old = { projects: 1, compute_hours: 2 };
    const summary = withSummaryDefaults({
        organization: {},
        totals: old,
        rows: [{ kind: 'project', id: 'p', ...old }],
    } as never);
    expect(summary.totals.sessions).toEqual({ total: 0, passed: 0, flagged: 0, accepted: 0, rejected: 0 });
    expect(summary.rows[0].visit_types).toEqual({ total: 0, older: 0 });
    expect(summary.totals.compute_by_resource).toEqual([]);
    expect(summary.totals.compute_hours).toBe(2);
    expect(summary.apps).toEqual([]);
    const sent = { total: 3, passed: 3, flagged: 0, accepted: 0, rejected: 0 };
    expect(withSummaryDefaults({ totals: { sessions: sent }, rows: [], apps: [] } as never).totals.sessions).toBe(sent);
});
