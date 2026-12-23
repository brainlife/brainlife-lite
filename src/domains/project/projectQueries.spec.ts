import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { projectQueries } from './projectQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

it("reads an organization's projects with the classic page's fields, and stays off without an id", async () => {
    mocks.get.mockResolvedValue({ data: { projects: [{ _id: 'p1', group_id: 5 }], count: 1 } });
    const projects = await new QueryClient().fetchQuery(projectQueries.byOrganization('o/1'));

    expect(projects).toEqual([{ _id: 'p1', group_id: 5 }]);
    expect(mocks.get.mock.calls[0][0]).toBe('https://wh.test/project/organization/o%2F1');
    expect(mocks.get.mock.calls[0][1].params).toEqual({
        select: 'name desc group_id private admins members guests access user_id',
    });
    expect(projectQueries.byOrganization(undefined).enabled).toBe(false);
});
