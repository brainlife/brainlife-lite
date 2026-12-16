import { QueryClient } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { fileQueries } from './fileQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

it('asks the warehouse which data objects reference a path', async () => {
    const response = { count: 1, datasets: [{ _id: 'd1', datatype: 't1', desc: 'T1w' }] };
    mocks.get.mockResolvedValue({ data: response });
    const client = new QueryClient();

    const result = await client.fetchQuery(fileQueries.references('project-1', 'derivatives/fmriprep/sub-01/'));

    expect(result).toEqual(response);
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringMatching(/files\/project-1\/references$/),
        expect.objectContaining({ params: { path: 'derivatives/fmriprep/sub-01' }, signal: expect.any(AbortSignal) })
    );
});

it.each([
    [undefined, 'a.nii.gz'],
    ['project-1', ''],
])('is disabled without a project or a path (%s, %s)', (projectId, path) => {
    expect(fileQueries.references(projectId, path).enabled).toBe(false);
});
