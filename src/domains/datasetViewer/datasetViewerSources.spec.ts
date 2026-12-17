import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask } from '@/domains/instance/Instance.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ZARR_VECTORS_UI } from '@/domains/dataset/zarrVectors.utils';
import { getDefaultOmeZarrDisplaySettings, type OmeZarrDisplayMetadata } from '@/lib/omeZarrMetadata.utils';
import { generateOmeZarrNeuroglancerUrl } from '@/lib/omeZarrNeuroglancer.utils';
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
vi.mock('@/lib/omeZarrMetadata.utils', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/lib/omeZarrMetadata.utils')>()),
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

const projectReference = (name: string, files: object[], extra: object = {}) =>
    makeDataset({
        storage: 'external',
        datatype: datatype(name),
        size: 12,
        storage_config: { provider: 's3-project', files, locator: { project: 'source-project' } },
        ...extra,
    } as unknown as Partial<IDataset>);
const projectDeps = (project: object) =>
    makeDeps({ queryClient: { fetchQuery: vi.fn().mockResolvedValue(project) } as never });
const omeZarrFiles = [{ kind: 'prefix', source_path: 'img.zarr' }];
const tiffFiles = [{ kind: 'object', source_path: 'a/b/img.tif' }];

describe('resolveOmeZarrStoreUrl guards', () => {
    it('returns null unless the dataset is an external s3-project OME-Zarr reference', async () => {
        const deps = projectDeps({ _id: 'p', storage_config: { bucket: 'b' } });
        const notExternal = projectReference('neuro/ome-zarr', omeZarrFiles, { storage: 's3fs' });
        const otherProvider = makeDataset({
            storage: 'external',
            datatype: datatype('neuro/ome-zarr'),
            storage_config: { provider: 'url', files: omeZarrFiles, locator: { project: 'source-project' } },
        } as unknown as Partial<IDataset>);

        expect(await resolveOmeZarrStoreUrl(deps, notExternal)).toBeNull();
        expect(await resolveOmeZarrStoreUrl(deps, otherProvider)).toBeNull();
        expect(await resolveOmeZarrStoreUrl(deps, projectReference('neuro/tiff', omeZarrFiles))).toBeNull();
        expect(deps.queryClient.fetchQuery).not.toHaveBeenCalled();
    });

    it('uses the first prefix entry that has a source path', async () => {
        const files = [{ kind: 'object', source_path: 'loose.tif' }, { kind: 'prefix' }, ...omeZarrFiles];
        const url = await resolveOmeZarrStoreUrl(
            projectDeps({ _id: 'p', storage_config: { bucket: 'b' } }),
            projectReference('neuro/ome-zarr', files)
        );
        expect(url).toBe('https://b.s3.amazonaws.com/p/img.zarr/');
    });

    it('does not add a second slash after a prefix that already ends in one', async () => {
        const url = await resolveOmeZarrStoreUrl(
            projectDeps({ _id: 'p', storage_config: { bucket: 'b', prefix: 'pre/' } }),
            projectReference('neuro/ome-zarr', omeZarrFiles)
        );
        expect(url).toBe('https://b.s3.amazonaws.com/pre/img.zarr/');
    });

    it('throws without a source project, a bucket or a project prefix', async () => {
        const noSourceProject = makeDataset({
            project: undefined,
            storage: 'external',
            datatype: datatype('neuro/ome-zarr'),
            storage_config: { provider: 's3-project', files: omeZarrFiles },
        } as unknown as Partial<IDataset>);
        await expect(resolveOmeZarrStoreUrl(makeDeps(), noSourceProject)).rejects.toThrow(
            'Reference input has no source project'
        );
        await expect(
            resolveOmeZarrStoreUrl(projectDeps({ _id: 'p' }), projectReference('neuro/ome-zarr', omeZarrFiles))
        ).rejects.toThrow('This OME-Zarr dataset has no accessible S3 location');
        await expect(
            resolveOmeZarrStoreUrl(
                projectDeps({ storage_config: { bucket: 'b' } }),
                projectReference('neuro/ome-zarr', omeZarrFiles)
            )
        ).rejects.toThrow('This OME-Zarr dataset has no accessible S3 location');
    });
});

describe('resolveDirectTiffSource guards', () => {
    it('returns null unless the dataset is an external s3-project TIFF reference', async () => {
        const deps = projectDeps({ _id: 'p', storage_config: { bucket: 'b' } });
        const otherProvider = makeDataset({
            storage: 'external',
            datatype: datatype('neuro/tiff'),
            storage_config: { provider: 'url', files: tiffFiles, locator: { project: 'source-project' } },
        } as unknown as Partial<IDataset>);

        expect(await resolveDirectTiffSource(deps, projectReference('tif', tiffFiles, { storage: 's3fs' }))).toBeNull();
        expect(await resolveDirectTiffSource(deps, otherProvider)).toBeNull();
        expect(await resolveDirectTiffSource(deps, projectReference('neuro/ome-zarr', tiffFiles))).toBeNull();
        expect(deps.queryClient.fetchQuery).not.toHaveBeenCalled();
    });

    it('uses the first object entry with a source path and names the file after its last path part', async () => {
        const files = [{ kind: 'prefix', source_path: 'store' }, { kind: 'object' }, ...tiffFiles];
        const source = await resolveDirectTiffSource(
            projectDeps({ _id: 'p', storage_config: { bucket: 'b', prefix: 'pre/' } }),
            projectReference('tif', files)
        );
        expect(source).toEqual({
            fileUrl: 'https://b.s3.amazonaws.com/pre/a/b/img.tif',
            fileName: 'img.tif',
            fileSize: 12,
        });
    });

    it('throws without a source object, a source project, a bucket or a project prefix', async () => {
        await expect(
            resolveDirectTiffSource(makeDeps(), projectReference('tif', [{ kind: 'object' }]))
        ).rejects.toThrow('This TIFF dataset has no registered source object');
        const noSourceProject = makeDataset({
            project: undefined,
            storage: 'external',
            datatype: datatype('tif'),
            storage_config: { provider: 's3-project', files: tiffFiles },
        } as unknown as Partial<IDataset>);
        await expect(resolveDirectTiffSource(makeDeps(), noSourceProject)).rejects.toThrow(
            'Reference input has no source project'
        );
        await expect(
            resolveDirectTiffSource(projectDeps({ _id: 'p' }), projectReference('tif', tiffFiles))
        ).rejects.toThrow('This TIFF dataset has no accessible S3 location');
        await expect(
            resolveDirectTiffSource(
                projectDeps({ storage_config: { bucket: 'b' } }),
                projectReference('tif', tiffFiles)
            )
        ).rejects.toThrow('This TIFF dataset has no accessible S3 location');
    });
});

describe('resolveDirectNiiVueSource viewers', () => {
    const vizFiles = (names: string[]) =>
        mocks.get.mockResolvedValue({ data: { files: names.map((name) => ({ name })) } });

    it('collects surface meshes with a Surfaces label', async () => {
        vizFiles(['lh.pial.gii', 't1.nii.gz']);
        const source = await resolveDirectNiiVueSource(
            makeDataset({ storage: 's3fs', datatype: datatype('neuro/surface') }),
            {
                _id: 'surfaces',
                ui: 'surfaces',
            }
        );
        expect(source?.meshCollectionLabel).toBe('Surfaces');
        expect(source?.meshSources?.map((mesh) => mesh.name)).toEqual(['lh.pial.gii']);
    });

    it('treats niivue on tract datatypes as a mesh viewer and on volumes as a volume viewer', async () => {
        vizFiles(['a.tck', 't1.nii.gz']);
        const tracts = await resolveDirectNiiVueSource(
            makeDataset({ storage: 's3fs', datatype: datatype('neuro/track/tck') }),
            { _id: 'niivue', ui: 'niivue' }
        );
        expect(tracts?.meshSources?.map((mesh) => mesh.name)).toEqual(['a.tck']);
        const volume = await resolveDirectNiiVueSource(
            makeDataset({ storage: 's3fs-embargo', datatype: datatype('neuro/t1w') }),
            { _id: 'niivue', ui: 'niivue' }
        );
        expect(volume).toMatchObject({ fileName: 't1.nii.gz', isCsd: false });
        expect(volume?.meshSources).toBeUndefined();
    });

    it('returns null when a mesh viewer finds no meshes or a volume viewer finds no volume', async () => {
        vizFiles(['t1.nii.gz']);
        expect(
            await resolveDirectNiiVueSource(makeDataset({ storage: 's3fs', datatype: datatype('neuro/tcks') }), {
                _id: 'tractview',
                ui: 'tractview',
            })
        ).toBeNull();
        vizFiles(['a.tck', 'notes.txt']);
        expect(
            await resolveDirectNiiVueSource(makeDataset({ storage: 's3fs', datatype: datatype('neuro/t1w') }), {
                _id: 'niivue',
                ui: 'niivue',
            })
        ).toBeNull();
    });

    it('matches only whole CSD coefficient file names, with or without gzip', async () => {
        vizFiles(['lmax12.nii.gz.bak', 'xlmax10.nii.gz', 'dir/lmax6.nii', 'lmax4.nii.gz']);
        const source = await resolveDirectNiiVueSource(
            makeDataset({ storage: 's3fs', datatype: datatype('neuro/csd') }),
            {
                _id: 'niivue',
                ui: 'niivue',
            }
        );
        expect(source).toMatchObject({ fileName: 'dir/lmax6.nii', isCsd: true });
    });
});

describe('searchForExistingStagedTask matching', () => {
    const original = {
        _id: 'original',
        config: {
            _outputs: [
                { id: 'other', subdir: 'other-subdir' },
                { id: 'out', subdir: 'out-subdir', files: { t1: 't1.nii.gz' } },
            ],
        },
    } as unknown as ITask;
    const provenance = (prov: object) => makeDataset({ prov } as Partial<IDataset>);

    it('looks up the finished original task and uses the output that matches output_id', async () => {
        const deps = makeDeps({ findTaskByParams: vi.fn().mockResolvedValue([original]) });

        const source = await searchForExistingStagedTask(
            deps,
            provenance({ task: { _id: 'original' }, output_id: 'out' })
        );

        expect(deps.findTaskByParams).toHaveBeenCalledWith({
            find: { _id: 'original', status: ETaskStatus.FINISHED },
            limit: 1,
        });
        expect(source).toEqual({ task: original, subdir: 'out-subdir', files: { t1: 't1.nii.gz' } });
    });

    it('returns nothing when the original task or its output is missing', async () => {
        expect(
            await searchForExistingStagedTask(makeDeps(), provenance({ task: { _id: 'original' }, output_id: 'out' }))
        ).toEqual({});
        expect(
            await searchForExistingStagedTask(
                makeDeps({ findTaskByParams: vi.fn().mockResolvedValue([original]) }),
                provenance({ task: { _id: 'original' }, output_id: 'missing' })
            )
        ).toEqual({});
        const noProvenance = makeDeps();
        expect(await searchForExistingStagedTask(noProvenance, makeDataset({}))).toEqual({});
        expect(noProvenance.findTaskByParams).not.toHaveBeenCalled();
    });

    it('uses the staged output that matches the dataset by dataset_id or id', async () => {
        const staged = (outputs: object[]) =>
            makeDeps({
                getExistingStagedTaskIfExists: vi
                    .fn()
                    .mockResolvedValue({ _id: 'staged', config: { _outputs: outputs } }),
            });

        const byDatasetId = await searchForExistingStagedTask(
            staged([
                { id: 'x', dataset_id: 'other', subdir: 'wrong' },
                { dataset_id: 'ds', subdir: 'right' },
            ]),
            makeDataset({})
        );
        expect(byDatasetId.subdir).toBe('right');
        const byId = await searchForExistingStagedTask(staged([{ id: 'ds', subdir: 'by-id' }]), makeDataset({}));
        expect(byId.subdir).toBe('by-id');
    });

    it('ignores a staged task without a matching output', async () => {
        const deps = makeDeps({
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({
                _id: 'staged',
                config: { _outputs: [{ id: 'other', dataset_id: 'other' }] },
            }),
        });
        expect(await searchForExistingStagedTask(deps, makeDataset({}))).toEqual({});
    });

    it('rejects a dataset without an id', async () => {
        await expect(searchForExistingStagedTask(makeDeps(), { project: 'p' } as IDataset)).rejects.toThrow(
            'No dataset id'
        );
    });
});

describe('task file and staging guards', () => {
    it('only treats names that start with a URL scheme as URLs', async () => {
        const files = await taskJsonFiles({ _id: 'task' } as ITask, undefined, 'sub', { a: 'dir/https://cdn/a.json' });
        expect(files).toEqual([
            {
                name: 'dir/https://cdn/a.json',
                url: 'https://amaretti.example/api/task/download/task/sub/dir/https%3A//cdn/a.json',
            },
        ]);
    });

    it('drops an empty subdir from the download path', async () => {
        const files = await taskJsonFiles({ _id: 'task' } as ITask, undefined, '', { a: 'a.json' });
        expect(files[0].url).toBe('https://amaretti.example/api/task/download/task/a.json');
    });

    it('rejects a task or dataset without an id, and an instance without an id', async () => {
        await expect(taskJsonFiles({} as ITask)).rejects.toThrow('No task id');
        await expect(stageData(makeDeps(), { project: 'p' } as IDataset)).rejects.toThrow('No dataset id');
        await expect(stageData(makeDeps(), { _id: 'ds' } as IDataset)).rejects.toThrow('No dataset id');
        const noInstanceId = makeDeps({ createNewInstance: vi.fn().mockResolvedValue({}) });
        await expect(stageData(noInstanceId, makeDataset({}))).rejects.toThrow('No instance id');
        expect(noInstanceId.stage).not.toHaveBeenCalled();
    });
});

describe('resolveViewerForDataset routes', () => {
    const accessibleStage = (task: object = {}) =>
        makeDeps({
            getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({
                _id: 'staged',
                config: { _outputs: [{ dataset_id: 'ds', subdir: 'ds', files: {} }] },
                ...task,
            }),
        });
    const jsonDatatype = { _id: 'json-type', name: 'report/json', files: [{ id: 'report', filename: 'report.json' }] };
    const dandiMask = makeDataset({
        storage: 'external',
        datatype: datatype('neuro/mask'),
        storage_config: {
            provider: 'dandi',
            files: [{ id: 'mask', access: { url: 'https://dandiarchive.s3.amazonaws.com/blobs/abc' } }],
        },
    } as unknown as Partial<IDataset>);

    it('opens a direct TIFF for the TIFF viewer and falls through when there is none', async () => {
        const viewer = await resolveViewerForDataset(
            projectDeps({ _id: 'p', storage_config: { bucket: 'b' } }),
            projectReference('tif', tiffFiles),
            { _id: 'tiff', ui: 'tiff' }
        );
        expect(viewer).toEqual({
            directTiff: { fileUrl: 'https://b.s3.amazonaws.com/p/a/b/img.tif', fileName: 'img.tif', fileSize: 12 },
        });
        const fallback = await resolveViewerForDataset(accessibleStage(), makeDataset({ storage: 's3fs' }), {
            _id: 'tiff',
            ui: 'tiff',
        });
        expect(fallback.path).toContain('/view/staged/tiff/');
    });

    it('routes external DANDI NIfTI to NiiVue, Neuroglancer or a brainlife viewer, but not for docker viewers', async () => {
        expect(
            (await resolveViewerForDataset(makeDeps(), dandiMask, { _id: 'niivue', ui: 'niivue' })).directNiiVue
        ).toMatchObject({
            fileUrl: 'https://dandiarchive.s3.amazonaws.com/blobs/abc',
            isMask: true,
        });
        const neuroglancer = await resolveViewerForDataset(makeDeps(), dandiMask, { _id: 'zarrview', ui: 'zarrview' });
        expect(neuroglancer.path).toContain(
            encodeURIComponent('https://dandiarchive.s3.amazonaws.com/blobs/abc|gzip:|nifti:')
        );
        const papaya = await resolveViewerForDataset(makeDeps(), dandiMask, { _id: 'papaya', ui: 'papaya' });
        expect(papaya.path).toMatch(/^https:\/\/brainlife\.io\/view#/);
        const docker = await resolveViewerForDataset(makeDeps(), dandiMask, {
            _id: 'papaya',
            ui: 'papaya',
            docker: true,
        });
        expect(docker.path).toContain('/novnc/staged-task/papaya/');
    });

    it('fetches the source project for Zarr Vectors only for external data', async () => {
        const zarrDatatype = datatype('neuro/track/zarr-vectors');
        const archived = makeDeps();
        const archivedViewer = await resolveViewerForDataset(
            archived,
            makeDataset({ storage: 's3fs', datatype: zarrDatatype }),
            { _id: ZARR_VECTORS_UI, ui: ZARR_VECTORS_UI }
        );
        expect(archived.queryClient.fetchQuery).not.toHaveBeenCalled();
        expect(archivedViewer.path).toContain(
            encodeURIComponent('s3://brainlife/archive/project/ds/vectors.zarrvectors/')
        );

        const external = projectDeps({ _id: 'p', storage_config: { bucket: 'b', prefix: 'pre' } });
        const externalViewer = await resolveViewerForDataset(
            external,
            projectReference('neuro/track/zarr-vectors', [{ kind: 'prefix', source_path: 'store' }], {
                datatype: zarrDatatype,
            }),
            { _id: ZARR_VECTORS_UI, ui: ZARR_VECTORS_UI }
        );
        expect(external.queryClient.fetchQuery).toHaveBeenCalled();
        expect(externalViewer.path).toContain(encodeURIComponent('s3://b/pre/store/'));
    });

    it('opens OME-Zarr in NiiVue from its store and rejects unsupported storage', async () => {
        const viewer = await resolveViewerForDataset(prefixedProjectDeps(), omeZarrReference(), {
            _id: 'niivue',
            ui: 'niivue',
        });
        expect(viewer).toEqual({ directNiiVue: { fileUrl: omeZarrStoreUrl, fileName: 'OME-Zarr', isOmeZarr: true } });
        const named = await resolveViewerForDataset(
            prefixedProjectDeps(),
            { ...omeZarrReference(), desc: 'Brain' },
            {
                _id: 'niivue',
                ui: 'niivue',
            }
        );
        expect(named.directNiiVue?.fileName).toBe('Brain');
        await expect(
            resolveViewerForDataset(
                makeDeps(),
                makeDataset({ storage: 's3fs', datatype: datatype('neuro/ome-zarr') }),
                {
                    _id: 'niivue',
                    ui: 'niivue',
                }
            )
        ).rejects.toThrow('This OME-Zarr storage source is not supported by NiiVue yet');
    });

    it('falls through when Neurosift, Neuroglancer or BossDB do not apply', async () => {
        const s3Dataset = makeDataset({ storage: 's3fs', datatype: datatype('neuro/t1w') });
        mocks.get.mockResolvedValue({ data: { files: [] } });
        expect(
            (await resolveViewerForDataset(accessibleStage(), s3Dataset, { _id: 'neurosift', ui: 'neurosift' })).path
        ).toContain('/view/staged/neurosift/');
        expect(
            (await resolveViewerForDataset(accessibleStage(), s3Dataset, { _id: 'neuroglancer', ui: 'neuroglancer' }))
                .path
        ).toContain('/view/staged/neuroglancer/');
        expect(
            (await resolveViewerForDataset(accessibleStage(), bossDBReference(), { _id: 'papaya', ui: 'papaya' })).path
        ).toContain('/view/staged/papaya/');
    });

    it('lists only JSON viz files, once each, for archived JSON data', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'a.json' }, { name: 'b.txt' }, { name: 'a.json' }] } });
        const viewer = await resolveViewerForDataset(makeDeps(), makeDataset({ storage: 's3fs' }), {
            _id: 'json',
            ui: 'json',
        });
        expect(viewer).toEqual({
            directJson: [{ name: 'a.json', url: 'https://warehouse.example/api/dataset/ds/viz-file/a.json' }],
        });
    });

    it('opens JSON and raw output from the original Batch task before any staged copy', async () => {
        mocks.signedTaskFile.mockResolvedValue('https://signed.example/report.json');
        const batchOriginal = () =>
            makeDeps({
                findTaskByParams: vi.fn().mockResolvedValue([
                    {
                        _id: 'original',
                        aws_job_id: 'job',
                        config: { _outputs: [{ id: 'out', subdir: 'out', files: { report: 'report.json' } }] },
                    },
                ]),
                getExistingStagedTaskIfExists: vi.fn().mockResolvedValue({ _id: 'staged' }),
                getTaskFiles: vi.fn().mockRejectedValue(new Error('Batch output is not on the cluster')),
            });
        const dataset = makeDataset({
            datatype: jsonDatatype as never,
            prov: { task: { _id: 'original' }, output_id: 'out' },
        } as Partial<IDataset>);

        const jsonDeps = batchOriginal();
        expect(await resolveViewerForDataset(jsonDeps, dataset, { _id: 'json', ui: 'json' })).toEqual({
            directJson: [{ name: 'report.json', url: 'https://signed.example/report.json' }],
        });
        expect(jsonDeps.getExistingStagedTaskIfExists).not.toHaveBeenCalled();
        expect(mocks.signedTaskFile).toHaveBeenCalledWith('original', 'out/report.json');

        const rawDeps = batchOriginal();
        expect(await resolveViewerForDataset(rawDeps, dataset, { _id: 'raw', ui: 'raw' })).toEqual({
            directAws: { taskId: 'original', subdir: 'out', mode: 'raw', entry: 'index.html' },
        });
        expect(rawDeps.getExistingStagedTaskIfExists).not.toHaveBeenCalled();
    });

    it('opens JSON and NiiVue from an accessible staged task', async () => {
        const json = await resolveViewerForDataset(
            accessibleStage(),
            makeDataset({ datatype: jsonDatatype as never }),
            {
                _id: 'json',
                ui: 'json',
            }
        );
        expect(json).toEqual({
            directJson: [
                { name: 'report.json', url: 'https://amaretti.example/api/task/download/staged/ds/report.json' },
            ],
        });
        const niivue = await resolveViewerForDataset(
            accessibleStage(),
            makeDataset({ datatype: datatype('neuro/t1w') }),
            {
                _id: 'niivue',
                ui: 'niivue',
            }
        );
        expect(niivue.directNiiVue?.fileName).toBe('t1.nii.gz');
    });

    it('opens JSON and NiiVue from a freshly staged task', async () => {
        const json = await resolveViewerForDataset(makeDeps(), makeDataset({ datatype: jsonDatatype as never }), {
            _id: 'json',
            ui: 'json',
        });
        expect(json).toEqual({
            directJson: [
                { name: 'report.json', url: 'https://amaretti.example/api/task/download/staged-task/ds/report.json' },
            ],
        });
        const niivue = await resolveViewerForDataset(makeDeps(), makeDataset({ datatype: datatype('neuro/t1w') }), {
            _id: 'niivue',
            ui: 'niivue',
        });
        expect(niivue.directNiiVue).toMatchObject({ fileName: 't1.nii.gz' });
        expect(niivue.directNiiVue?.fileUrl).toContain('/task/download/staged-task/ds/t1.nii.gz');
    });
});
