import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask } from '@/domains/instance/Instance.model';
import {
    generateOmeZarrNeuroglancerUrl,
    getDefaultOmeZarrDisplaySettings,
    type OmeZarrDisplayMetadata,
} from '@/lib/neuroglancer.utils';
import {
    DatasetViewerSourceDeps,
    isTaskAccessible,
    resolveDirectNiiVueSource,
    resolveDirectTiffSource,
    resolveOmeZarrNeuroglancerUrl,
    resolveOmeZarrStoreUrl,
    resolveViewerForDataset,
    searchForExistingStagedTask,
    stageData,
    stagedNiiVue,
    taskJsonFiles,
} from './datasetViewerSources';

const mocks = vi.hoisted(() => ({ get: vi.fn(), signedTaskFile: vi.fn(), inspectOmeZarr: vi.fn() }));
vi.mock('@/lib/neuroglancer.utils', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/lib/neuroglancer.utils')>()),
    inspectOmeZarrDisplayMetadata: mocks.inspectOmeZarr,
}));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/domains/awsBatch/awsBatchOutput', () => ({ signedTaskFile: mocks.signedTaskFile }));

const omeZarrMetadata: OmeZarrDisplayMetadata = {
    axes: ['c', 'z', 'y', 'x'],
    shape: [2, 10, 20, 30],
    position: [15, 10, 5],
    primaryArrayPath: '0',
    multiscaleValid: true,
    invalidScaleLevels: [],
    spatialDimensions: 3,
    channelAxis: 'c',
    channelOrigin: 0,
    channelCount: 2,
    recommendedLayout: 'xy',
    hasPublisherDisplaySettings: false,
    rgbLike: false,
    channels: [
        { index: 0, label: 'DAPI', color: '#0000ff', active: true },
        { index: 1, label: 'GFP', color: '#00ff00', active: false },
    ],
};
const omeZarrStoreUrl = 'https://source-bucket.s3.amazonaws.com/pre/img.zarr/';

const datatype = (name: string) => ({ _id: `${name}-id`, name }) as IDataset['datatype'];
const makeDataset = (overrides: Partial<IDataset>) => ({ _id: 'ds', project: 'project', ...overrides }) as IDataset;

const omeZarrReference = (overrides: object = {}) =>
    makeDataset({
        storage: 'external',
        datatype: datatype('neuro/ome-zarr'),
        storage_config: {
            provider: 's3-project',
            files: [{ kind: 'prefix', source_path: 'img.zarr' }],
            locator: { bucket: 'source-bucket' },
            ...overrides,
        },
    } as unknown as Partial<IDataset>);
const bossDBReference = () =>
    makeDataset({
        storage: 'external',
        datatype: datatype('neuro/bossdb'),
        storage_config: { provider: 'bossdb', access: { cloudpath: 's3://bossdb/a/b/em' }, locator: { channel: 'em' } },
    } as unknown as Partial<IDataset>);
const prefixedProjectDeps = () =>
    makeDeps({
        queryClient: {
            fetchQuery: vi.fn().mockResolvedValue({ _id: 'p', storage_config: { prefix: 'pre' } }),
        } as never,
    });

function makeDeps(overrides: Partial<DatasetViewerSourceDeps> = {}): DatasetViewerSourceDeps {
    return {
        queryClient: { fetchQuery: vi.fn().mockResolvedValue({ _id: 'source-project' }) } as never,
        projectGroupId: 7,
        findTaskByParams: vi.fn().mockResolvedValue([]),
        getExistingStagedTaskIfExists: vi.fn().mockResolvedValue(null),
        getTaskFiles: vi.fn().mockResolvedValue([]),
        createNewInstance: vi.fn().mockResolvedValue({ _id: 'instance' }),
        stage: vi.fn().mockResolvedValue({ data: { task: { _id: 'staged-task' } } }),
        ...overrides,
    };
}

beforeEach(() => {
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://warehouse.example/api/');
    vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.example/api/');
    vi.stubEnv('VITE_LEGACY_UI_URL', 'https://legacy.example');
});
afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
    localStorage.clear();
});

describe('resolveDirectNiiVueSource', () => {
    const s3Dataset = (name: string) => makeDataset({ storage: 's3fs', datatype: datatype(name) });

    it('skips datasets that are not in project storage or use a docker viewer', async () => {
        expect(
            await resolveDirectNiiVueSource(makeDataset({ storage: 'external' }), { _id: 'niivue', ui: 'niivue' })
        ).toBeNull();
        expect(
            await resolveDirectNiiVueSource(s3Dataset('neuro/t1w'), { _id: 'niivue', ui: 'niivue', docker: true })
        ).toBeNull();
        expect(await resolveDirectNiiVueSource(s3Dataset('neuro/t1w'), { _id: 'papaya', ui: 'papaya' })).toBeNull();
        expect(mocks.get).not.toHaveBeenCalled();
    });

    it('picks the first volume file', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'notes.txt' }, { name: 't1.nii.gz' }] } });
        expect(await resolveDirectNiiVueSource(s3Dataset('neuro/t1w'), { _id: 'niivue', ui: 'niivue' })).toEqual({
            fileUrl: 'https://warehouse.example/api/dataset/ds/viz-file/t1.nii.gz',
            fileName: 't1.nii.gz',
            isCsd: false,
        });
    });

    it('collects meshes for a tract viewer', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'a.tck', size: 3 }, { name: 't1.nii.gz' }] } });
        const source = await resolveDirectNiiVueSource(
            makeDataset({ storage: 's3fs', datatype: datatype('neuro/tcks'), desc: 'tracts' }),
            { _id: 'tractview', ui: 'tractview' }
        );
        expect(source).toEqual({
            fileUrl: '',
            fileName: 'tracts',
            meshSources: [{ name: 'a.tck', size: 3, url: 'https://warehouse.example/api/dataset/ds/viz-file/a.tck' }],
            meshCollectionLabel: 'Tracts',
        });
    });

    it('uses the highest CSD order and throws when none is present', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'lmax4.nii.gz' }, { name: 'lmax8.nii.gz' }] } });
        expect(
            (await resolveDirectNiiVueSource(s3Dataset('neuro/csd'), { _id: 'niivue', ui: 'niivue' }))?.fileName
        ).toBe('lmax8.nii.gz');
        mocks.get.mockResolvedValue({ data: { files: [{ name: 't1.nii.gz' }] } });
        await expect(
            resolveDirectNiiVueSource(s3Dataset('neuro/csd'), { _id: 'niivue', ui: 'niivue' })
        ).rejects.toThrow('No CSD coefficient volume found');
    });
});

describe('S3 project references', () => {
    const reference = (name: string, files: object[], locator: object = {}) =>
        makeDataset({
            storage: 'external',
            datatype: datatype(name),
            size: 12,
            storage_config: { provider: 's3-project', project: 'source-project', files, locator },
        } as unknown as Partial<IDataset>);

    it('builds the OME-Zarr store URL from the source project prefix', async () => {
        const deps = makeDeps({
            queryClient: {
                fetchQuery: vi.fn().mockResolvedValue({ _id: 'p', storage_config: { bucket: 'b', prefix: 'pre' } }),
            } as never,
        });
        const url = await resolveOmeZarrStoreUrl(
            deps,
            reference('neuro/ome-zarr', [{ kind: 'prefix', source_path: 'img.zarr' }])
        );
        expect(url).toBe('https://b.s3.amazonaws.com/pre/img.zarr/');
    });

    it('rejects an OME-Zarr reference without a store root', async () => {
        await expect(resolveOmeZarrStoreUrl(makeDeps(), reference('neuro/ome-zarr', []))).rejects.toThrow(
            'This OME-Zarr dataset has no registered store root'
        );
        expect(await resolveOmeZarrStoreUrl(makeDeps(), makeDataset({ storage: 's3fs' }))).toBeNull();
    });

    it('builds a direct TIFF source, preferring the locator bucket', async () => {
        const source = await resolveDirectTiffSource(
            makeDeps(),
            reference('neuro/tiff', [{ kind: 'object', source_path: 'dir/img.tif' }], { bucket: 'locator-bucket' })
        );
        expect(source).toEqual({
            fileUrl: 'https://locator-bucket.s3.amazonaws.com/source-project/dir/img.tif',
            fileName: 'img.tif',
            fileSize: 12,
        });
    });
});

describe('resolveOmeZarrNeuroglancerUrl', () => {
    it('returns null when the dataset has no OME-Zarr store', async () => {
        expect(await resolveOmeZarrNeuroglancerUrl(makeDeps(), makeDataset({ storage: 's3fs' }))).toBeNull();
        expect(mocks.inspectOmeZarr).not.toHaveBeenCalled();
    });

    it('returns only a path when the store has no display metadata', async () => {
        mocks.inspectOmeZarr.mockResolvedValue(null);

        const viewer = await resolveOmeZarrNeuroglancerUrl(prefixedProjectDeps(), omeZarrReference());

        expect(mocks.inspectOmeZarr).toHaveBeenCalledWith(omeZarrStoreUrl);
        expect(viewer).toEqual({ path: generateOmeZarrNeuroglancerUrl(omeZarrStoreUrl) });
    });

    it('returns a path and the OME-Zarr display state with default settings', async () => {
        mocks.inspectOmeZarr.mockResolvedValue(omeZarrMetadata);
        const display = getDefaultOmeZarrDisplaySettings(omeZarrMetadata);

        const viewer = await resolveOmeZarrNeuroglancerUrl(prefixedProjectDeps(), omeZarrReference());

        expect(viewer).toEqual({
            path: generateOmeZarrNeuroglancerUrl(omeZarrStoreUrl, { metadata: omeZarrMetadata, display }),
            omeZarr: { source: omeZarrStoreUrl, metadata: omeZarrMetadata, display },
        });
    });
});

describe('staged task lookup', () => {
    const provenanceDataset = makeDataset({
        prov: { task: { _id: 'original' }, output_id: 'out', subdir: 'prov-subdir' },
    } as unknown as Partial<IDataset>);
    const originalTask = {
        _id: 'original',
        aws_job_id: 'job',
        config: { _outputs: [{ id: 'out', subdir: 'out-subdir', files: { index: 'a.html' } }] },
    } as unknown as ITask;
    const stagedTask = {
        _id: 'staged',
        config: { _outputs: [{ id: 'ds', subdir: 'ds', files: { t1: 't1.nii.gz' } }] },
    } as unknown as ITask;

    it('uses the staged copy when there is one', async () => {
        const deps = makeDeps({ getExistingStagedTaskIfExists: vi.fn().mockResolvedValue(stagedTask) });
        expect(await searchForExistingStagedTask(deps, provenanceDataset)).toEqual({
            task: stagedTask,
            subdir: 'ds',
            files: { t1: 't1.nii.gz' },
        });
        expect(deps.findTaskByParams).not.toHaveBeenCalled();
    });

    it('prefers the original Batch output over a staged copy when asked', async () => {
        const deps = makeDeps({
            findTaskByParams: vi.fn().mockResolvedValue([originalTask]),
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue(stagedTask),
        });
        expect(await searchForExistingStagedTask(deps, provenanceDataset, true)).toEqual({
            task: originalTask,
            subdir: 'prov-subdir',
            files: { index: 'a.html' },
        });
        expect(deps.getExistingStagedTaskIfExists).not.toHaveBeenCalled();
    });

    it('falls back to the original task when nothing is staged', async () => {
        const deps = makeDeps({ findTaskByParams: vi.fn().mockResolvedValue([originalTask]) });
        expect((await searchForExistingStagedTask(deps, provenanceDataset)).task).toBe(originalTask);
        expect(await searchForExistingStagedTask(makeDeps(), makeDataset({}))).toEqual({});
    });

    it('reports whether task files can be listed', async () => {
        expect(await isTaskAccessible(makeDeps(), 'task')).toBe(true);
        expect(await isTaskAccessible(makeDeps({ getTaskFiles: vi.fn().mockRejectedValue(new Error()) }), 'task')).toBe(
            false
        );
    });

    it('stages a dataset through a new download instance in the project group', async () => {
        const deps = makeDeps();
        expect(await stageData(deps, makeDataset({}))).toEqual({ _id: 'staged-task' });
        expect(deps.createNewInstance).toHaveBeenCalledWith({
            description: '',
            name: 'brainlife.download',
            groupId: 7,
        });
        expect(deps.stage).toHaveBeenCalledWith({ instanceId: 'instance', datasetIds: ['ds'] });
    });
});

describe('task files', () => {
    it('lists JSON files as https, signed Batch or amaretti download URLs', async () => {
        localStorage.setItem('jwt', 'tok');
        mocks.signedTaskFile.mockResolvedValue('https://signed.example/a.json');
        const files = { a: 'a.json', b: 'https://cdn.example/b.json' };

        expect(await taskJsonFiles({ _id: 'task' } as ITask, undefined, 'sub', files)).toEqual([
            { name: 'a.json', url: 'https://amaretti.example/api/task/download/task/sub/a.json?at=tok' },
            { name: 'https://cdn.example/b.json', url: 'https://cdn.example/b.json' },
        ]);
        expect(
            await taskJsonFiles({ _id: 'task', aws_job_id: 'job' } as ITask, undefined, 'sub', { a: 'a.json' })
        ).toEqual([{ name: 'a.json', url: 'https://signed.example/a.json' }]);
        expect(mocks.signedTaskFile).toHaveBeenCalledWith('task', 'sub/a.json');
        await expect(taskJsonFiles({ _id: 'task' } as ITask, undefined, '', { a: 'ftp://x/a.json' })).rejects.toThrow(
            'Unsupported JSON file URL'
        );
    });

    it('builds a staged NiiVue source only for the non-docker niivue viewer', async () => {
        const task = { _id: 'task' } as ITask;
        expect(
            await stagedNiiVue(task, datatype('neuro/t1w') as never, 'sub', undefined, { _id: 'papaya', ui: 'papaya' })
        ).toBeNull();
        const source = await stagedNiiVue(task, datatype('neuro/t1w') as never, 'sub', undefined, {
            _id: 'niivue',
            ui: 'niivue',
        });
        expect(source?.fileName).toBe('t1.nii.gz');
    });
});

describe('resolveViewerForDataset', () => {
    it('opens a Neurosift URL for an external NWB reference', async () => {
        const viewer = await resolveViewerForDataset(
            makeDeps(),
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/nwb'),
                storage_config: { provider: 'url', access: { url: 'https://files.example/a.nwb' } },
            } as unknown as Partial<IDataset>),
            { _id: 'neurosift', ui: 'neurosift' }
        );
        expect(viewer.path).toContain('https://neurosift.app/?p=/nwb&url=');
    });

    it('opens a legacy viewer path from an accessible staged task', async () => {
        const deps = makeDeps({
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({
                _id: 'staged',
                config: { _outputs: [{ dataset_id: 'ds', subdir: 'ds', files: {} }] },
            }),
        });
        const viewer = await resolveViewerForDataset(deps, makeDataset({ datatype: datatype('neuro/t1w') }), {
            _id: 'papaya',
            ui: 'papaya',
        });
        expect(viewer.path).toContain('https://legacy.example/view/staged/papaya/');
        expect(deps.stage).not.toHaveBeenCalled();
    });

    it('returns an AWS output source for a Batch task html viewer', async () => {
        const deps = makeDeps({
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({
                _id: 'staged',
                aws_job_id: 'job',
                config: { _outputs: [{ dataset_id: 'ds', subdir: 'ds', files: {} }] },
            }),
        });
        const viewer = await resolveViewerForDataset(deps, makeDataset({}), { _id: 'html', ui: 'html' });
        expect(viewer).toEqual({ directAws: { taskId: 'staged', subdir: 'ds', mode: 'html', entry: 'index.html' } });
    });

    it('stages the dataset when no accessible task exists', async () => {
        const deps = makeDeps({
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({
                _id: 'gone',
                config: { _outputs: [{ dataset_id: 'ds', subdir: 'ds', files: {} }] },
            }),
            getTaskFiles: vi.fn().mockRejectedValue(new Error('removed')),
        });
        const viewer = await resolveViewerForDataset(deps, makeDataset({ datatype: datatype('neuro/t1w') }), {
            _id: 'papaya',
            ui: 'papaya',
        });
        expect(deps.stage).toHaveBeenCalled();
        expect(viewer.path).toContain('https://legacy.example/view/staged-task/papaya/');
    });

    it('opens a BossDB channel in Neuroglancer', async () => {
        const viewer = await resolveViewerForDataset(makeDeps(), bossDBReference(), {
            _id: 'neuroglancer',
            ui: 'neuroglancer',
        });
        const state = JSON.parse(decodeURIComponent(viewer.path!.split('#!')[1]));
        expect(state.layers).toEqual([
            expect.objectContaining({ type: 'image', name: 'em', source: 'precomputed://s3://bossdb/a/b/em' }),
        ]);
        expect(mocks.inspectOmeZarr).not.toHaveBeenCalled();
    });

    it('opens an OME-Zarr reference in Neuroglancer with its display state', async () => {
        mocks.inspectOmeZarr.mockResolvedValue(omeZarrMetadata);

        const viewer = await resolveViewerForDataset(prefixedProjectDeps(), omeZarrReference(), {
            _id: 'zarrview',
            ui: 'zarrview',
        });

        expect(viewer.omeZarr?.source).toBe(omeZarrStoreUrl);
        expect(viewer.path).toBe(
            generateOmeZarrNeuroglancerUrl(omeZarrStoreUrl, {
                metadata: omeZarrMetadata,
                display: getDefaultOmeZarrDisplaySettings(omeZarrMetadata),
            })
        );
    });

    it('rejects a dataset without an id', async () => {
        await expect(
            resolveViewerForDataset(makeDeps(), { project: 'p' } as IDataset, { _id: 'papaya', ui: 'papaya' })
        ).rejects.toThrow('No dataset id');
    });
});
