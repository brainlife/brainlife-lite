import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { resourceQueries } from './resourceQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

it('reads the compute environments behind an AWS Batch resource', async () => {
    const environments = [{ name: 'env', arn: 'arn', computeResources: { maxvCpus: 8 } }];
    mocks.get.mockResolvedValue({ data: { environments } });
    const resource = { _id: 'r1', resource_type: 'aws_batch', aws_config: { batch_queue: 'q' } } as const;
    await expect(new QueryClient().fetchQuery(resourceQueries.batchCapacity(resource))).resolves.toEqual({
        environments,
    });
    expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/r1\/batch\/compute-environment$/);
});

it('only asks saved AWS Batch resources for capacity, without retrying', () => {
    expect(resourceQueries.batchCapacity({ _id: 'r1', resource_type: 'ssh' }).enabled).toBe(false);
    expect(resourceQueries.batchCapacity({ _id: '', resource_type: 'aws_batch' }).enabled).toBe(false);
    const capacity = resourceQueries.batchCapacity({ _id: 'r1', resource_type: 'aws_batch' });
    expect(capacity.enabled).toBe(true);
    expect(capacity.retry).toBe(false);
});

it("lists an organization's resources with the classic organization page's find and select", async () => {
    const resources = [{ _id: 'r1', name: 'Cluster' }];
    mocks.get.mockResolvedValue({ data: { count: 1, resources } });
    await expect(new QueryClient().fetchQuery(resourceQueries.byOrganization('org-1'))).resolves.toEqual(resources);
    const [url, { params }] = mocks.get.mock.calls[0];
    expect(url).toMatch(/resource$/);
    expect(JSON.parse(params.find)).toEqual({ organization: 'org-1', status: { $ne: 'removed' } });
    expect(params.select).toBe(
        'resource_id config.desc config.maxtask name citation status status_msg lastok_date active gids stats avatar'
    );
    expect(resourceQueries.byOrganization(undefined).enabled).toBe(false);
});
