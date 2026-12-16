import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask } from '@/domains/instance/Instance.model';
import {
    awsOutputSource,
    buildBossDBOverlayPath,
    buildComparisonCodes,
    buildCompatibleDatasetById,
    buildDatasetPool,
    buildDirectVizFileUrl,
    buildModalTitle,
    buildPanelGridTemplate,
    buildViewerPath,
    buildVisualizerOptions,
    findCompatibleDatasets,
    formatViewerFrameError,
    listRenderedDatasetIds,
    pickSelectedDatasets,
    readStoredJwt,
    resetOmeZarrFrameContrast,
    resolveBossDBNeuroglancerUrl,
    resolveNeurosiftUrl,
    updateOmeZarrFrameDisplay,
} from './datasetViewer.helpers';
import { NEUROSIFT_OPTION, TIFF_OPTION } from './datasetViewer.consts';
import type { DatasetViewerFrameState } from './useDatasetViewerFrames';
import { ZARR_VECTORS_UI } from '@/domains/dataset/zarrVectors.utils';
import { generateOmeZarrNeuroglancerUrl } from '@/lib/omeZarrNeuroglancer.utils';

const datatype = (name: string, uis: object[] = []) => ({ _id: `${name}-id`, name, uis }) as IDataset['datatype'];
const makeDataset = (overrides: Partial<IDataset>) => ({ project: 'project', ...overrides }) as IDataset;

const bossDBChannel = (id: string, channel: string, type: string, experiment = 'exp') =>
    makeDataset({
        _id: id,
        storage: 'external',
        storage_config: {
            provider: 'bossdb',
            locator: { collection: 'col', experiment, channel },
            access: { cloudpath: `s3://bossdb/col/${experiment}/${channel}` },
            channel: { type },
        },
    } as unknown as Partial<IDataset>);

afterEach(() => {
    vi.unstubAllEnvs();
    localStorage.clear();
});

describe('buildVisualizerOptions', () => {
    it('uses the loaded datatype viewers for run outputs and adds the default JSON viewer logo', () => {
        const options = buildVisualizerOptions({
            dataset: undefined,
            datasetDatatypeId: undefined,
            outputDatatype: { uis: [{ _id: 'json', ui: 'json', name: 'JSON' }] } as never,
            runConfigs: { task: { _id: 'task' } as ITask },
        });
        expect(options).toHaveLength(1);
        expect(options[0].avatar).toBeTruthy();
    });

    it('returns no options without a dataset or run', () => {
        expect(
            buildVisualizerOptions({
                dataset: undefined,
                datasetDatatypeId: undefined,
                outputDatatype: undefined,
                runConfigs: undefined,
            })
        ).toEqual([]);
    });

    it('offers only Neurosift for an external NWB reference', () => {
        const options = buildVisualizerOptions({
            dataset: makeDataset({
                storage: 'external',
                datatype: datatype('neuro/nwb', [{ _id: 'niivue', ui: 'niivue' }]),
            }),
            datasetDatatypeId: undefined,
            outputDatatype: undefined,
            runConfigs: undefined,
        });
        expect(options).toEqual([NEUROSIFT_OPTION]);
    });

    it('offers only the TIFF viewer for external TIFF data', () => {
        const options = buildVisualizerOptions({
            dataset: makeDataset({ storage: 'external', datatype: datatype('neuro/tiff') }),
            datasetDatatypeId: undefined,
            outputDatatype: undefined,
            runConfigs: undefined,
        });
        expect(options).toEqual([TIFF_OPTION]);
    });

    it('keeps Neuroglancer and adds Niivue for external OME-Zarr', () => {
        const options = buildVisualizerOptions({
            dataset: makeDataset({
                storage: 'external',
                datatype: datatype('neuro/ome-zarr', [
                    { ui: 'neuroglancer', name: 'Neuroglancer' },
                    { ui: 'papaya', name: 'Papaya' },
                ]),
            }),
            datasetDatatypeId: undefined,
            outputDatatype: undefined,
            runConfigs: undefined,
        });
        expect(options.map((option) => option.ui)).toEqual(['neuroglancer', 'niivue']);
    });

    it('adds a direct Niivue option for external masks without one', () => {
        const options = buildVisualizerOptions({
            dataset: makeDataset({
                storage: 'external',
                datatype: datatype('neuro/mask', [{ _id: 'papaya', ui: 'papaya' }]),
            }),
            datasetDatatypeId: undefined,
            outputDatatype: undefined,
            runConfigs: undefined,
        });
        expect(options.map((option) => option.ui)).toEqual(['papaya', 'niivue']);
    });
});

describe('dataset pool and selection', () => {
    const t1 = makeDataset({
        _id: 'a',
        datatype: 't1' as never,
        meta: { subject: '01' },
    } as unknown as Partial<IDataset>);
    const t1Again = makeDataset({
        _id: 'b',
        datatype: 't1' as never,
        meta: { subject: '01' },
    } as unknown as Partial<IDataset>);
    const dwi = makeDataset({
        _id: 'c',
        datatype: 'dwi' as never,
        meta: { subject: '01' },
    } as unknown as Partial<IDataset>);

    it('dedupes the pool by dataset id, keeping the first copy', () => {
        const pool = buildDatasetPool([t1], [{ ...t1, desc: 'later' }, dwi], t1Again);
        expect(pool.map((item) => item._id)).toEqual(['a', 'c', 'b']);
        expect(pool[0].desc).toBeUndefined();
    });

    it('finds datasets with the same datatype as the selected one', () => {
        expect(findCompatibleDatasets([t1, t1Again, dwi], t1).map((item) => item._id)).toEqual(['a', 'b']);
        expect(findCompatibleDatasets([t1], undefined)).toEqual([]);
    });

    it('falls back to the selected dataset when it has no subject', () => {
        const noSubject = makeDataset({ _id: 'x', datatype: 't1' as never });
        expect(findCompatibleDatasets([t1, t1Again], noSubject)).toEqual([noSubject]);
    });

    it('picks selected datasets in selection order and skips unknown ids', () => {
        expect(pickSelectedDatasets(['b', 'missing', 'a'], [t1, t1Again]).map((item) => item._id)).toEqual(['b', 'a']);
    });

    it('gives numbered colour codes only to groups with more than one dataset', () => {
        const codes = buildComparisonCodes([t1, t1Again, dwi]);
        expect(codes.a).toEqual({ index: 1, color: '#2563eb' });
        expect(codes.b).toEqual({ index: 2, color: '#d97706' });
        expect(codes.c).toBeUndefined();
    });

    it('lets compatible datasets override cached ones by id', () => {
        const cached = { ...t1, desc: 'cached' };
        const byId = buildCompatibleDatasetById({ a: cached, z: dwi }, [t1]);
        expect(byId.get('a')).toBe(t1);
        expect(byId.get('z')).toBe(dwi);
    });
});

describe('listRenderedDatasetIds', () => {
    it('includes cached, active-frame and selected ids once each', () => {
        const frames: Record<string, DatasetViewerFrameState> = {
            busy: { loading: true, error: null },
            idle: { loading: false, error: null },
            failed: { loading: false, error: 'boom' },
        };
        expect(listRenderedDatasetIds({ cached: makeDataset({}) }, frames, ['selected', 'busy'])).toEqual([
            'cached',
            'busy',
            'failed',
            'selected',
        ]);
    });
});

describe('buildBossDBOverlayPath', () => {
    it('overlays two BossDB channels from the same experiment', () => {
        const path = buildBossDBOverlayPath([
            bossDBChannel('a', 'em', 'image'),
            bossDBChannel('b', 'seg', 'annotation'),
        ]);
        expect(path).toContain('neuroglancer');
    });

    it('returns null for one dataset, mixed experiments, non-BossDB data or no image layer', () => {
        expect(buildBossDBOverlayPath([bossDBChannel('a', 'em', 'image')])).toBeNull();
        expect(
            buildBossDBOverlayPath([bossDBChannel('a', 'em', 'image'), bossDBChannel('b', 'em', 'image', 'other')])
        ).toBeNull();
        expect(buildBossDBOverlayPath([bossDBChannel('a', 'em', 'image'), makeDataset({ _id: 'b' })])).toBeNull();
        expect(
            buildBossDBOverlayPath([bossDBChannel('a', 'x', 'annotation'), bossDBChannel('b', 'y', 'segmentation')])
        ).toBeNull();
    });
});

describe('modal layout', () => {
    const labelled = makeDataset({ _id: 'a', datatype: datatype('neuro/t1w'), meta: { subject: '01' } } as never);

    it('builds the modal title from the panel state', () => {
        const base = { title: 'Niivue', bossDBOverlayPath: null, selectedDatasetsForView: [labelled] };
        expect(buildModalTitle({ ...base, selectedDataset: undefined, panelCount: 1 })).toBe('Niivue');
        expect(buildModalTitle({ ...base, selectedDataset: labelled, panelCount: 1 })).toBe('Niivue - neuro/t1w (01)');
        expect(buildModalTitle({ ...base, selectedDataset: labelled, panelCount: 3 })).toBe(
            'Niivue - Comparing 3 datasets'
        );
        expect(
            buildModalTitle({ ...base, selectedDataset: labelled, bossDBOverlayPath: 'https://ng', panelCount: 2 })
        ).toBe('Niivue - 2 overlaid channels');
    });

    it('lays out the panel grid by panel count, with one cell while a panel is focused', () => {
        expect(buildPanelGridTemplate('a', 4)).toEqual({ gridTemplateColumns: '1fr', gridTemplateRows: '1fr' });
        expect(buildPanelGridTemplate(null, 1)).toEqual({ gridTemplateColumns: '1fr', gridTemplateRows: '1fr' });
        expect(buildPanelGridTemplate(null, 2)).toEqual({ gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr' });
        expect(buildPanelGridTemplate(null, 3)).toEqual({
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1.2fr',
        });
        expect(buildPanelGridTemplate(null, 4)).toEqual({
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1fr',
        });
    });

    it('formats a frame error with the viewer name', () => {
        expect(formatViewerFrameError('Papaya')).toBe(
            'Viewer failed to load (Papaya). Try again or open in a new window.'
        );
    });
});

describe('viewer URLs', () => {
    it('reads the stored JWT', () => {
        expect(readStoredJwt()).toBeNull();
        localStorage.setItem('jwt', 'token');
        expect(readStoredJwt()).toBe('token');
    });

    it('builds a direct viz-file URL with an encoded path and the stored token', () => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://warehouse.example/api/');
        localStorage.setItem('jwt', 'a b');
        expect(buildDirectVizFileUrl('ds', 'dir/t 1.nii.gz')).toBe(
            'https://warehouse.example/api/dataset/ds/viz-file/dir/t%201.nii.gz?at=a%20b'
        );
    });

    it('builds a legacy viewer path with the UI config in the hash', () => {
        vi.stubEnv('VITE_LEGACY_UI_URL', 'https://legacy.example/');
        const path = buildViewerPath(
            { _id: 'task' } as ITask,
            { name: 'neuro/t1w' } as never,
            'out',
            { t1: 't1.nii.gz' },
            { _id: 'papaya', ui: 'papaya' }
        );
        const [base, hash] = path.split('#');
        expect(base).toBe(`https://legacy.example/view/task/papaya/${btoa('neuro/t1w')}/out`);
        expect(JSON.parse(atob(hash))).toEqual({
            task_id: 'task',
            type: 'papaya',
            datatype: 'neuro/t1w',
            subdir: 'out',
            files: { t1: 't1.nii.gz' },
        });
        expect(
            buildViewerPath({ _id: 'task' } as ITask, undefined, undefined, undefined, {
                _id: 'x',
                ui: 'x',
                docker: true,
            })
        ).toContain('/novnc/task/x/');
    });

    it('returns an AWS output source only for Batch tasks with an html or raw viewer', () => {
        const awsTask = { _id: 'task', aws_job_id: 'job' } as ITask;
        expect(awsOutputSource(awsTask, 'out', { index: 'report.html' }, { _id: 'html', ui: 'html' })).toEqual({
            taskId: 'task',
            subdir: 'out',
            mode: 'html',
            entry: 'report.html',
        });
        expect(awsOutputSource(awsTask, 'out', undefined, { _id: 'raw', ui: 'raw' })?.entry).toBe('index.html');
        expect(awsOutputSource(awsTask, 'out', undefined, { _id: 'niivue', ui: 'niivue' })).toBeUndefined();
        expect(
            awsOutputSource({ _id: 'task' } as ITask, 'out', undefined, { _id: 'html', ui: 'html' })
        ).toBeUndefined();
    });

    it('builds a Neurosift URL from a DANDI asset with archive context', () => {
        const url = resolveNeurosiftUrl(
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/nwb'),
                storage_config: {
                    provider: 'dandi',
                    locator: { asset_id: 'asset 1', dandiset: '000001', version: 'draft' },
                },
            } as unknown as Partial<IDataset>)
        );
        expect(url).toBe(
            `https://neurosift.app/?p=/nwb&url=${encodeURIComponent('https://api.dandiarchive.org/api/assets/asset%201/download/')}&dandisetId=000001&dandisetVersion=draft`
        );
    });

    it('returns null for non-NWB data and throws for an NWB reference without a URL', () => {
        expect(resolveNeurosiftUrl(makeDataset({ storage: 's3fs' }))).toBeNull();
        expect(() =>
            resolveNeurosiftUrl(makeDataset({ storage: 'external', datatype: datatype('neuro/nwb') }))
        ).toThrow('This NWB reference does not have a usable provider URL');
    });

    it('builds a BossDB Neuroglancer URL and rejects channels without a cloud path', () => {
        const bossDB = (access: object) =>
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/bossdb'),
                storage_config: { provider: 'bossdb', access, locator: { channel: 'em' } },
            } as unknown as Partial<IDataset>);
        expect(resolveBossDBNeuroglancerUrl(bossDB({ cloudpath: 's3://bossdb/a/b/em' }))?.path).toContain(
            'neuroglancer'
        );
        expect(() => resolveBossDBNeuroglancerUrl(bossDB({}))).toThrow(
            'This BossDB channel has no public CloudVolume source'
        );
        expect(resolveBossDBNeuroglancerUrl(makeDataset({ storage: 's3fs' }))).toBeNull();
    });
});

describe('OME-Zarr frame display', () => {
    const omeZarrFrame: DatasetViewerFrameState = {
        path: 'old',
        loading: false,
        error: null,
        omeZarr: {
            source: 'https://bucket.s3.amazonaws.com/store.zarr',
            metadata: {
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
            },
            display: { mode: 'single', channelIndex: 0, useRecommendedContrast: true },
        },
    };

    it('applies a display update, rebuilds the path and bumps the reload token', () => {
        const next = updateOmeZarrFrameDisplay({ a: omeZarrFrame }, 'a', { mode: 'composite' });
        expect(next.a.omeZarr?.display.mode).toBe('composite');
        expect(next.a.path).not.toBe('old');
        expect(next.a.reloadToken).toBe(1);
    });

    it('resets contrast by rebuilding the path with the same display', () => {
        const next = resetOmeZarrFrameContrast({ a: { ...omeZarrFrame, reloadToken: 2 } }, 'a');
        expect(next.a.omeZarr).toBe(omeZarrFrame.omeZarr);
        expect(next.a.path).not.toBe('old');
        expect(next.a.reloadToken).toBe(3);
    });

    it('rebuilds the whole frame with the new path and a reload token that starts at 1', () => {
        const display = { ...omeZarrFrame.omeZarr!.display, channelIndex: 1 };
        expect(updateOmeZarrFrameDisplay({ a: omeZarrFrame }, 'a', { channelIndex: 1 })).toEqual({
            a: {
                ...omeZarrFrame,
                path: generateOmeZarrNeuroglancerUrl(omeZarrFrame.omeZarr!.source, {
                    metadata: omeZarrFrame.omeZarr!.metadata,
                    display,
                }),
                omeZarr: { ...omeZarrFrame.omeZarr, display },
                reloadToken: 1,
            },
        });
        expect(resetOmeZarrFrameContrast({ a: omeZarrFrame }, 'a')).toEqual({
            a: {
                ...omeZarrFrame,
                path: generateOmeZarrNeuroglancerUrl(omeZarrFrame.omeZarr!.source, {
                    metadata: omeZarrFrame.omeZarr!.metadata,
                    display: omeZarrFrame.omeZarr!.display,
                }),
                reloadToken: 1,
            },
        });
    });

    it('leaves frames without OME-Zarr untouched', () => {
        const frames = { a: { loading: false, error: null } };
        expect(updateOmeZarrFrameDisplay(frames, 'a', { mode: 'composite' })).toBe(frames);
        expect(resetOmeZarrFrameContrast(frames, 'a')).toBe(frames);
    });
});

const optionsFor = (dataset: IDataset) =>
    buildVisualizerOptions({ dataset, datasetDatatypeId: undefined, outputDatatype: undefined, runConfigs: undefined });
const neuroglancerLayers = (path: string | null | undefined) =>
    JSON.parse(decodeURIComponent(path!.split('#!')[1])).layers as { name: string; type: string; source: string }[];

describe('buildVisualizerOptions defaults and storage checks', () => {
    it('adds the Neurosift and JSON logos only to options without an avatar', () => {
        const options = optionsFor(
            makeDataset({
                storage: 's3fs',
                datatype: datatype('report/json', [
                    { ui: 'neurosift' },
                    { ui: 'json', avatar: 'custom-json.svg' },
                    { ui: 'papaya' },
                ]),
            })
        );
        expect(options.map((option) => option.avatar)).toEqual([NEUROSIFT_OPTION.avatar, 'custom-json.svg', undefined]);
        expect(options[0].ui).toBe('neurosift');
    });

    it('drops a datatype Zarr Vectors viewer and adds the built-in one only for Zarr Vectors data', () => {
        const zarrViewer = { _id: 'zv', ui: ZARR_VECTORS_UI, name: 'Datatype Zarr Vectors' };
        expect(
            optionsFor(
                makeDataset({ storage: 's3fs', datatype: datatype('neuro/t1w', [zarrViewer, { ui: 'papaya' }]) })
            ).map((option) => option.ui)
        ).toEqual(['papaya']);
        const zarrOptions = optionsFor(
            makeDataset({
                storage: 's3fs',
                datatype: datatype('neuro/track/zarr-vectors', [zarrViewer, { ui: 'papaya' }]),
            })
        );
        expect(zarrOptions.map((option) => option.name)).toEqual([undefined, 'Neuroglancer (Zarr Vectors)']);
    });

    it('reuses a datatype Neurosift option for external NWB', () => {
        const neurosift = { ui: 'neurosift', name: 'Custom Neurosift', avatar: 'custom.png' };
        expect(
            optionsFor(
                makeDataset({ storage: 'external', datatype: datatype('neuro/nwb', [{ ui: 'papaya' }, neurosift]) })
            )
        ).toEqual([neurosift]);
    });

    it("uses the datatype's Niivue avatar for external OME-Zarr, with a default", () => {
        const withAvatar = optionsFor(
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/ome-zarr', [
                    { ui: 'papaya', avatar: 'papaya.png' },
                    { ui: 'niivue', avatar: 'niivue.png' },
                ]),
            })
        );
        expect(withAvatar.map((option) => [option.ui, option.avatar])).toEqual([['niivue', 'niivue.png']]);
        const withoutAvatar = optionsFor(
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/ome-zarr', [{ ui: 'papaya', avatar: 'p.png' }]),
            })
        );
        expect(withoutAvatar[0].avatar).toBe('https://avatars.githubusercontent.com/u/80818499');
    });

    it('keeps the datatype viewers for archived NWB, OME-Zarr, TIFF and mask data', () => {
        const uis = [{ ui: 'papaya' }];
        for (const name of ['neuro/nwb', 'neuro/ome-zarr', 'neuro/tiff', 'neuro/mask']) {
            expect(
                optionsFor(makeDataset({ storage: 's3fs', datatype: datatype(name, uis) })).map((option) => option.ui)
            ).toEqual(['papaya']);
        }
    });

    it('does not add a second Niivue option for external masks that already have one', () => {
        const options = optionsFor(
            makeDataset({
                storage: 'external',
                datatype: datatype('neuro/mask', [{ ui: 'niivue', name: 'Mine' }, { ui: 'papaya' }]),
            })
        );
        expect(options.map((option) => option.name ?? option.ui)).toEqual(['Mine', 'papaya']);
    });
});

describe('findCompatibleDatasets fallback', () => {
    it('returns the selected dataset when nothing in the pool matches it', () => {
        const selected = makeDataset({
            _id: 'a',
            datatype: 't1' as never,
            meta: { subject: '01' },
        } as Partial<IDataset>);
        const other = makeDataset({ _id: 'b', datatype: 'dwi' as never, meta: { subject: '01' } } as Partial<IDataset>);
        expect(findCompatibleDatasets([other], selected)).toEqual([selected]);
    });
});

describe('buildBossDBOverlayPath channels', () => {
    const channel = (id: string, config: object, extra: object = {}) =>
        makeDataset({
            _id: id,
            storage: 'external',
            storage_config: { provider: 'bossdb', ...config },
            ...extra,
        } as unknown as Partial<IDataset>);
    const imageChannel = bossDBChannel('a', 'em', 'image');

    it('rejects the overlay when any channel lacks a collection, experiment or cloud path, or is not BossDB', () => {
        const complete = { collection: 'col', experiment: 'exp', channel: 'seg' };
        const access = { cloudpath: 's3://bossdb/col/exp/seg' };
        expect(
            buildBossDBOverlayPath([imageChannel, channel('b', { locator: { ...complete, collection: 1 }, access })])
        ).toBeNull();
        expect(
            buildBossDBOverlayPath([imageChannel, channel('b', { locator: { ...complete, experiment: 1 }, access })])
        ).toBeNull();
        expect(buildBossDBOverlayPath([imageChannel, channel('b', { locator: complete, access: {} })])).toBeNull();
        expect(
            buildBossDBOverlayPath([imageChannel, channel('b', { locator: complete, access }, { storage: 's3fs' })])
        ).toBeNull();
        expect(
            buildBossDBOverlayPath([
                imageChannel,
                makeDataset({
                    _id: 'b',
                    storage: 'external',
                    storage_config: { provider: 'url', locator: complete, access },
                } as never),
            ])
        ).toBeNull();
    });

    it('rejects channels that share a missing collection or experiment', () => {
        const access = (name: string) => ({ cloudpath: `s3://bossdb/col/exp/${name}` });
        const pair = (locator: object) => [
            channel('a', { locator: { ...locator, channel: 'em' }, access: access('em'), channel: { type: 'image' } }),
            channel('b', {
                locator: { ...locator, channel: 'seg' },
                access: access('seg'),
                channel: { type: 'image' },
            }),
        ];
        expect(buildBossDBOverlayPath(pair({ experiment: 'exp' }))).toBeNull();
        expect(buildBossDBOverlayPath(pair({ collection: 'col' }))).toBeNull();
        expect(buildBossDBOverlayPath(pair({ collection: 'col', experiment: 'exp' }))).toContain('neuroglancer');
    });

    it('names layers by channel, description or a default and types them by channel type or first tag', () => {
        const access = (name: string) => ({ cloudpath: `s3://bossdb/col/exp/${name}` });
        const path = buildBossDBOverlayPath([
            imageChannel,
            channel(
                'b',
                {
                    locator: { collection: 'col', experiment: 'exp' },
                    access: access('b'),
                    channel: { type: 'Annotation' },
                },
                { desc: 'Labels' }
            ),
            channel(
                'c',
                { locator: { collection: 'col', experiment: 'exp' }, access: access('c') },
                { datatype_tags: ['segmentation'] }
            ),
            channel('d', { locator: { collection: 'col', experiment: 'exp', channel: 'raw' }, access: access('d') }),
        ]);
        expect(neuroglancerLayers(path).map((layer) => [layer.name, layer.type])).toEqual([
            ['em', 'image'],
            ['Labels', 'segmentation'],
            ['BossDB channel', 'segmentation'],
            ['raw', 'image'],
        ]);
    });
});

describe('resolveNeurosiftUrl branches', () => {
    const nwb = (storage_config: object, storage = 'external') =>
        makeDataset({ storage, datatype: datatype('neuro/nwb'), storage_config } as unknown as Partial<IDataset>);
    const accessUrl = { url: 'https://files.example/a.nwb' };
    const neurosiftFor = (url: string) => `https://neurosift.app/?p=/nwb&url=${encodeURIComponent(url)}`;

    it('returns null for archived NWB and external non-NWB data', () => {
        expect(resolveNeurosiftUrl(nwb({ provider: 'url', access: accessUrl }, 's3fs'))).toBeNull();
        expect(
            resolveNeurosiftUrl(
                makeDataset({
                    storage: 'external',
                    datatype: datatype('neuro/t1w'),
                    storage_config: { access: accessUrl },
                } as never)
            )
        ).toBeNull();
    });

    it('uses an https access URL and rejects a plain http one', () => {
        expect(resolveNeurosiftUrl(nwb({ provider: 'url', access: accessUrl }))).toBe(
            neurosiftFor('https://files.example/a.nwb')
        );
        expect(() =>
            resolveNeurosiftUrl(nwb({ provider: 'url', access: { url: 'http://files.example/a.nwb' } }))
        ).toThrow('This NWB reference does not have a usable provider URL');
    });

    it('builds DANDI and EMBER asset URLs only for their provider and a string asset id', () => {
        expect(resolveNeurosiftUrl(nwb({ provider: 'ember', locator: { asset_id: 'x' } }))).toBe(
            neurosiftFor('https://api-dandi.emberarchive.org/api/assets/x/download/')
        );
        expect(resolveNeurosiftUrl(nwb({ provider: 'url', locator: { asset_id: 'x' }, access: accessUrl }))).toBe(
            neurosiftFor('https://files.example/a.nwb')
        );
        expect(resolveNeurosiftUrl(nwb({ provider: 'dandi', locator: { asset_id: 5 }, access: accessUrl }))).toBe(
            neurosiftFor('https://files.example/a.nwb')
        );
        expect(resolveNeurosiftUrl(nwb({ provider: 'ember', locator: { asset_id: 5 }, access: accessUrl }))).toBe(
            neurosiftFor('https://files.example/a.nwb')
        );
    });
});

describe('resolveBossDBNeuroglancerUrl branches', () => {
    const bossDB = (extra: object = {}, config: object = {}) =>
        makeDataset({
            storage: 'external',
            datatype: datatype('neuro/bossdb'),
            storage_config: { provider: 'bossdb', access: { cloudpath: 's3://bossdb/a/b/em' }, ...config },
            ...extra,
        } as unknown as Partial<IDataset>);

    it('returns null for archived data, other providers and other datatypes', () => {
        expect(resolveBossDBNeuroglancerUrl(bossDB({ storage: 's3fs' }))).toBeNull();
        expect(resolveBossDBNeuroglancerUrl(bossDB({}, { provider: 'url' }))).toBeNull();
        expect(resolveBossDBNeuroglancerUrl(bossDB({ datatype: datatype('neuro/ome-zarr') }))).toBeNull();
    });

    it('uses a segmentation layer for annotation or segmentation channels in any case', () => {
        const layerType = (type?: string) =>
            neuroglancerLayers(resolveBossDBNeuroglancerUrl(bossDB({}, { channel: { type } }))?.path)[0].type;
        expect(layerType('Segmentation')).toBe('segmentation');
        expect(layerType('annotation')).toBe('segmentation');
        expect(layerType('image')).toBe('image');
        expect(layerType(undefined)).toBe('image');
    });

    it('names the layer by channel, description or a default', () => {
        const layerName = (extra: object, config: object) =>
            neuroglancerLayers(resolveBossDBNeuroglancerUrl(bossDB(extra, config))?.path)[0].name;
        expect(layerName({ desc: 'Desc' }, { locator: { channel: 'em' } })).toBe('em');
        expect(layerName({ desc: 'Desc' }, { locator: { channel: 3 } })).toBe('Desc');
        expect(layerName({}, {})).toBe('BossDB channel');
    });
});

describe('remaining layout and path helpers', () => {
    const labelled = makeDataset({ _id: 'a', datatype: datatype('neuro/t1w'), meta: { subject: '01' } } as never);

    it('only says comparing for more than one panel', () => {
        const base = { title: 'Niivue', bossDBOverlayPath: null, selectedDataset: labelled };
        expect(buildModalTitle({ ...base, panelCount: 1, selectedDatasetsForView: [] })).toBe('Niivue');
        expect(buildModalTitle({ ...base, panelCount: 2, selectedDatasetsForView: [labelled] })).toBe(
            'Niivue - Comparing 2 datasets'
        );
    });

    it('leaves the subdir out of a viewer path when there is none', () => {
        vi.stubEnv('VITE_LEGACY_UI_URL', 'https://legacy.example');
        const path = buildViewerPath({ _id: 'task' } as ITask, { name: 'neuro/t1w' } as never, undefined, undefined, {
            _id: 'papaya',
            ui: 'papaya',
        });
        expect(path.split('#')[0]).toBe(`https://legacy.example/view/task/papaya/${btoa('neuro/t1w')}`);
    });

    it('lists a frame as rendered for each kind of activity', () => {
        const frames: Record<string, DatasetViewerFrameState> = {
            path: { path: 'https://viewer', loading: false, error: null },
            niivue: { directNiiVue: { fileUrl: 'u', fileName: 'f' }, loading: false, error: null },
            tiff: { directTiff: { fileUrl: 'u', fileName: 'f' }, loading: false, error: null },
            json: { directJson: [], loading: false, error: null },
            aws: { directAws: { taskId: 't', mode: 'html' }, loading: false, error: null },
            idle: { loading: false, error: null },
        };
        expect(listRenderedDatasetIds({}, frames, [])).toEqual(['path', 'niivue', 'tiff', 'json', 'aws']);
    });
});
