import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@models/Instance.model';
import { awsBatchQueries } from './awsBatchQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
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

describe('jobDefinitions', () => {
    it('loads the active job definitions for a saved resource when fetched', async () => {
        const definitions = [{ jobDefinitionName: 'brainlife-basic', jobDefinitionArn: 'arn:1', revision: 3 }];
        mocks.get.mockResolvedValue({ data: { definitions } });
        const client = new QueryClient();

        const result = await client.fetchQuery(awsBatchQueries.jobDefinitions('6af34e0fd3dfad1b73a18656'));

        expect(result).toEqual(definitions);
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringContaining('resource/6af34e0fd3dfad1b73a18656/batch/job-definitions'),
            expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
    });

    it('returns an empty list when the API sends no definitions', async () => {
        mocks.get.mockResolvedValue({ data: {} });
        const client = new QueryClient();

        await expect(client.fetchQuery(awsBatchQueries.jobDefinitions('6af34e0fd3dfad1b73a18656'))).resolves.toEqual(
            []
        );
    });

    it('does not load on its own, so the Browse button decides when to fetch', () => {
        expect(awsBatchQueries.jobDefinitions('6af34e0fd3dfad1b73a18656').enabled).toBe(false);
    });

    it.each([undefined, '', 'invalid-id'])('never requests an invalid resource id: %s', async (resourceId) => {
        const client = new QueryClient();

        await expect(client.fetchQuery(awsBatchQueries.jobDefinitions(resourceId))).rejects.toThrow(
            'Save the resource before browsing AWS job definitions.'
        );
        expect(mocks.get).not.toHaveBeenCalled();
    });
});
