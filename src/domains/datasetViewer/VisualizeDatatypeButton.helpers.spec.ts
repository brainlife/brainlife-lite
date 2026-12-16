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
} from './VisualizeDatatypeButton.helpers';
import { NEUROSIFT_OPTION, TIFF_OPTION } from './VisualizeDatatypeButton.consts';
import type { DatasetViewerFrameState } from './useDatasetViewerFrames';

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

    it('leaves frames without OME-Zarr untouched', () => {
        const frames = { a: { loading: false, error: null } };
        expect(updateOmeZarrFrameDisplay(frames, 'a', { mode: 'composite' })).toBe(frames);
        expect(resetOmeZarrFrameContrast(frames, 'a')).toBe(frames);
    });
});
