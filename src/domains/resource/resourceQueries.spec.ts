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

it('polls the AWS Batch queue metrics of a resource every 30 seconds', async () => {
    const metrics = { queue: 'q', region: 'us-east-1', counts: { RUNNING: 2 } };
    mocks.get.mockResolvedValue({ data: metrics });
    const options = resourceQueries.batchMetrics('r1');
    expect(options.refetchInterval).toBe(30000);
    expect(options.retry).toBe(false);
    expect(resourceQueries.batchMetrics(undefined).enabled).toBe(false);
    await expect(new QueryClient().fetchQuery(options)).resolves.toEqual(metrics);
    expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/r1\/batch\/metrics$/);
});

it('lists the job definitions of an AWS Batch resource, and an empty list when none come back', async () => {
    const definitions = [{ name: 'brainlife-basic', arn: 'arn:jd', revision: 3 }];
    mocks.get.mockResolvedValueOnce({ data: { definitions } }).mockResolvedValueOnce({ data: {} });
    await expect(new QueryClient().fetchQuery(resourceQueries.batchJobDefinitions('r1'))).resolves.toEqual(definitions);
    expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/r1\/batch\/job-definitions$/);
    await expect(new QueryClient().fetchQuery(resourceQueries.batchJobDefinitions('r1'))).resolves.toEqual([]);
});
