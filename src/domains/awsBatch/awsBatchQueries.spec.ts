import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { awsBatchQueries } from './awsBatchQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

it.each([undefined, '', 'undefined', 'invalid-id'])(
    'never requests an invalid resource even through an imperative fetch: %s',
    async (resourceId) => {
        const client = new QueryClient();
        const options = awsBatchQueries.job(resourceId, 'job', ETaskStatus.FAILED);
        expect(options.enabled).toBe(false);
        await expect(client.fetchQuery(options)).rejects.toThrow('AWS job details are unavailable for this task.');
        expect(mocks.get).not.toHaveBeenCalled();
    }
);
it('requires a run ID even if the resource is valid', async () => {
    const client = new QueryClient();
    await expect(
        client.fetchQuery(awsBatchQueries.job('6af34e0fd3dfad1b73a18656', undefined, ETaskStatus.FAILED))
    ).rejects.toThrow('AWS job details are unavailable');
    expect(mocks.get).not.toHaveBeenCalled();
});
it('loads a valid resource and run with cancellation support', async () => {
    mocks.get.mockResolvedValue({ data: { status: 'FAILED' } });
    const client = new QueryClient();
    const result = await client.fetchQuery(awsBatchQueries.job('6af34e0fd3dfad1b73a18656', 'job', ETaskStatus.FAILED));
    expect(result.status).toBe('FAILED');
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('resource/6af34e0fd3dfad1b73a18656/batch/job/job'),
        expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
});
