import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildMatchingDatasetsFind, datasetQueries } from './datasetQueries';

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
        expect(mocks.get.mock.calls[0][0]).toMatch(/dataset$/);
        expect(mocks.get.mock.calls[0][1].params).toMatchObject({
            populate: JSON.stringify([{ path: 'datatype' }]),
            select: '_id datatype tags datatype_tags desc meta status storage storage_config project removed',
            sort: '_id',
        });
        expect(mocks.get.mock.calls[1][1].params).toMatchObject({ skip: 2, limit: 100 });
        expect(JSON.parse(mocks.get.mock.calls[0][1].params.find)).toEqual({
            project: 'project',
            removed: false,
            'meta.subject': 'sub-01',
        });
    });

    it('waits for a subject', () => {
        expect(datasetQueries.subjectDatasets('project', '').enabled).toBe(false);
        expect(datasetQueries.subjectDatasets('project', 'sub-01').enabled).toBe(true);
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

    it.each(['s3fs', 's3fs-embargo', 'copy'])('lists files for %s storage', async (storage) => {
        mocks.get.mockResolvedValue({ data: { files: [] } });
        await expect(
            client().fetchQuery(datasetQueries.viewerFiles('project', { _id: 'd1', storage }))
        ).resolves.toEqual([]);
        expect(mocks.get).toHaveBeenCalledTimes(1);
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

    it('asks for stored, not removed datasets of the project with their datatype', async () => {
        mocks.get.mockResolvedValue({ data: { datasets: [{ _id: 'a' }] } });
        await expect(client().fetchQuery(datasetQueries.interactiveDatasets('project'))).resolves.toEqual([
            { _id: 'a' },
        ]);
        expect(mocks.get.mock.calls[0][0]).toMatch(/dataset$/);
        const params = mocks.get.mock.calls[0][1].params;
        expect(JSON.parse(params.find)).toEqual({ project: 'project', status: 'stored', removed: false });
        expect(params).toMatchObject({
            select: 'project meta datatype datatype_tags storage storage_config viz_preview size tags',
            populate: 'datatype',
            sort: 'meta.subject meta.session',
            limit: 500,
        });
    });

    it('asks for saved datasets by id with the same fields', async () => {
        mocks.get.mockResolvedValue({ data: { datasets: [] } });
        await client().fetchQuery(datasetQueries.interactiveDatasetsByIds(['a', 'b']));
        expect(mocks.get.mock.calls[0][0]).toMatch(/dataset$/);
        const params = mocks.get.mock.calls[0][1].params;
        expect(JSON.parse(params.find)).toEqual({ _id: { $in: ['a', 'b'] } });
        expect(params).toMatchObject({
            select: 'project meta datatype datatype_tags storage storage_config viz_preview size tags',
            populate: 'datatype',
        });
    });

    it('waits for a project, or for saved ids', () => {
        expect(datasetQueries.cohortSummary(undefined).enabled).toBe(false);
        expect(datasetQueries.cohortSummary('project').enabled).toBe(true);
        expect(datasetQueries.interactiveDatasets(undefined).enabled).toBe(false);
        expect(datasetQueries.interactiveDatasets('project').enabled).toBe(true);
        expect(datasetQueries.interactiveDatasetsByIds([]).enabled).toBe(false);
        expect(datasetQueries.interactiveDatasetsByIds(['a']).enabled).toBe(true);
    });
});

describe('buildMatchingDatasetsFind', () => {
    const base = { projectId: 'p1', datatypeId: 'dt1' };

    it('matches a rule subject in either spelling, as the rule handler does', () => {
        // meta.subject is stored without "sub-", but older datasets may still say "sub-01"
        expect(buildMatchingDatasetsFind({ ...base, inputSubject: 'sub-01' })['meta.subject']).toEqual({
            $in: ['01', 'sub-01'],
        });
        expect(buildMatchingDatasetsFind({ ...base, inputSubject: '01' })['meta.subject']).toEqual({
            $in: ['01', 'sub-01'],
        });
    });

    it('matches a subject pattern with "sub-" in either spelling, as the rule handler does', () => {
        const find = buildMatchingDatasetsFind({ ...base, subjectMatch: '^sub-01' });
        const regex = new RegExp((find['meta.subject'] as { $regex: string }).$regex);
        expect(regex.test('01')).toBe(true);
        expect(regex.test('sub-01')).toBe(true);
        expect(regex.test('101')).toBe(false);
    });

    it('sends a subject pattern without "sub-" unchanged', () => {
        expect(buildMatchingDatasetsFind({ ...base, subjectMatch: '^0[1-5]' })['meta.subject']).toEqual({
            $regex: '^0[1-5]',
        });
    });

    it('leaves the subject unconstrained without a rule subject', () => {
        expect(buildMatchingDatasetsFind(base)['meta.subject']).toBeUndefined();
    });
});
