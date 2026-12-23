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

it('reads the execution-count history of a resource', async () => {
    const points = [
        [1700000000, 0],
        [1700010800, 2.5],
    ];
    mocks.get.mockResolvedValue({ data: points });
    await expect(new QueryClient().fetchQuery(resourceQueries.usage.byResourceId('r1'))).resolves.toEqual(points);
    expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/usage\/r1$/);
    expect(resourceQueries.usage.byResourceId(undefined).enabled).toBe(false);
});
