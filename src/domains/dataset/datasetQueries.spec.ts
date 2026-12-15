import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { datasetQueries } from './datasetQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe('subjectDatasets', () => {
    it('pages through every dataset of the subject', async () => {
        mocks.get
            .mockResolvedValueOnce({ data: { datasets: [{ _id: 'a' }, { _id: 'b' }], count: 3 } })
            .mockResolvedValueOnce({ data: { datasets: [{ _id: 'c' }], count: 3 } });
        await expect(client().fetchQuery(datasetQueries.subjectDatasets('project', 'sub-01'))).resolves.toEqual([
            { _id: 'a' },
            { _id: 'b' },
            { _id: 'c' },
        ]);
        expect(mocks.get).toHaveBeenCalledTimes(2);
        expect(mocks.get.mock.calls[1][1].params).toMatchObject({ skip: 2, limit: 100 });
        expect(JSON.parse(mocks.get.mock.calls[0][1].params.find)).toEqual({
            project: 'project',
            removed: false,
            'meta.subject': 'sub-01',
        });
    });

    it('stops when a page comes back empty', async () => {
        mocks.get.mockResolvedValue({ data: { datasets: [], count: 5 } });
        await expect(client().fetchQuery(datasetQueries.subjectDatasets('project', 'sub-01'))).resolves.toEqual([]);
        expect(mocks.get).toHaveBeenCalledTimes(1);
    });
});

describe('viewerFiles', () => {
    it('has no file list for storage the viewer cannot read', async () => {
        await expect(
            client().fetchQuery(datasetQueries.viewerFiles('project', { _id: 'd1', storage: 'url' }))
        ).resolves.toBeNull();
        expect(mocks.get).not.toHaveBeenCalled();
    });

    it('lists the files of a dataset in project storage', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 't1.nii.gz' }] } });
        await expect(
            client().fetchQuery(datasetQueries.viewerFiles('project', { _id: 'd 1', storage: 's3fs' }))
        ).resolves.toEqual([{ name: 't1.nii.gz' }]);
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringMatching(/dataset\/d%201\/mrview-files$/),
            expect.objectContaining({ params: { projectId: 'project' } })
        );
    });
});

describe('publication picker datasets', () => {
    it('reads the cohort summary of a project', async () => {
        mocks.get.mockResolvedValue({ data: { counts: { HCP: 2 }, total: 2 } });
        await expect(client().fetchQuery(datasetQueries.cohortSummary('project'))).resolves.toEqual({
            counts: { HCP: 2 },
            total: 2,
        });
        expect(mocks.get).toHaveBeenCalledWith(expect.stringMatching(/dataset\/cohort-summary$/), {
            params: { project: 'project' },
        });
    });

    it('treats a missing dataset list as empty', async () => {
        mocks.get.mockResolvedValue({ data: {} });
        await expect(client().fetchQuery(datasetQueries.interactiveDatasets('project'))).resolves.toEqual([]);
        await expect(client().fetchQuery(datasetQueries.interactiveDatasetsByIds(['a', 'b']))).resolves.toEqual([]);
        expect(mocks.get.mock.calls[1][1].params).toMatchObject({ limit: 2 });
    });

    it('does not look up saved datasets when there are none', () => {
        expect(datasetQueries.interactiveDatasetsByIds([]).enabled).toBe(false);
    });
});
