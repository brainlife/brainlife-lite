import { JSON_VIEWER_UI } from '@/domains/datatype/jsonViewer';
import type { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask, ITaskOutput } from '@/domains/instance/Instance.model';
import { isZarrVectorsDatatype, ZARR_VECTORS_UI } from '@/domains/dataset/zarrVectors.utils';
import { generateBossDBNeuroglancerUrl, generateBossDBOverlayNeuroglancerUrl } from '@/lib/bossDBNeuroglancer.utils';
import type { OmeZarrDisplaySettings } from '@/lib/omeZarrMetadata.utils';
import { generateOmeZarrNeuroglancerUrl } from '@/lib/omeZarrNeuroglancer.utils';
import neurosiftLogo from '@/assets/neurosift.png';
import jsonViewerLogo from '@/assets/json-viewer.svg';
import {
    areDatasetsViewerCompatible,
    getDatasetDatatypeKey,
    getDatasetHeaderLabel,
    getDatasetId,
    getDatasetSubject,
} from './DatasetViewerSidebar.helpers';
import {
    DATASET_COMPARE_CODE_COLORS,
    NEUROGLANCER_UI_IDS,
    NEUROSIFT_BASE_URL,
    NEUROSIFT_OPTION,
    TIFF_OPTION,
} from './datasetViewer.consts';
import type { AwsBatchOutputSource, ViewerFiles } from './datasetViewerSources';
import type { DatasetViewerFrameState } from './useDatasetViewerFrames';

export type VisualizeRunConfigs = { task?: ITask; output?: ITaskOutput };
export type ComparisonCode = { index: number; color: string };

export function buildVisualizerOptions({
    dataset,
    datasetDatatypeId,
    outputDatatype,
    runConfigs,
}: {
    dataset: IDataset | undefined;
    datasetDatatypeId: string | undefined;
    outputDatatype: IDataType | null | undefined;
    runConfigs: VisualizeRunConfigs | undefined;
}): IDatatypeVisualizerOption[] {
    let options: IDatatypeVisualizerOption[];
    if (runConfigs || datasetDatatypeId) {
        options = (outputDatatype?.uis || []) as IDatatypeVisualizerOption[];
    } else if (dataset) {
        options = (
            typeof dataset.datatype === 'string' ? [] : dataset.datatype?.uis || []
        ) as IDatatypeVisualizerOption[];
    } else {
        options = [];
    }

    options = options.map((option) =>
        option.ui === JSON_VIEWER_UI && !option.avatar
            ? { ...option, avatar: jsonViewerLogo }
            : option.ui === NEUROSIFT_OPTION.ui && !option.avatar
              ? { ...option, avatar: neurosiftLogo }
              : option
    );

    const datatypeName = typeof dataset?.datatype === 'string' ? undefined : dataset?.datatype?.name;
    options = options.filter((option) => option.ui !== ZARR_VECTORS_UI);
    if (dataset && isZarrVectorsDatatype(dataset.datatype)) {
        return [
            ...options,
            {
                _id: ZARR_VECTORS_UI,
                ui: ZARR_VECTORS_UI,
                name: 'Neuroglancer (Zarr Vectors)',
                desc: 'Explore this Zarr Vectors store directly from S3.',
            },
        ];
    }
    const isExternalNwb = dataset?.storage === 'external' && datatypeName === 'neuro/nwb';
    if (isExternalNwb) {
        return [options.find((option) => option.ui === NEUROSIFT_OPTION.ui) || NEUROSIFT_OPTION];
    }
    const isExternalOmeZarr = dataset?.storage === 'external' && datatypeName === 'neuro/ome-zarr';
    if (isExternalOmeZarr) {
        return [
            ...options.filter((option) => !!option.ui && NEUROGLANCER_UI_IDS.has(option.ui)),
            {
                _id: 'ome-zarr-niivue',
                ui: 'niivue',
                name: 'Niivue',
                desc: 'View OME-Zarr in 3D or slices.',
                avatar:
                    options.find((option) => option.ui === 'niivue')?.avatar ||
                    'https://avatars.githubusercontent.com/u/80818499',
            },
        ];
    }
    const isExternalTiff =
        dataset?.storage === 'external' && ['tif', 'tiff', 'neuro/tif', 'neuro/tiff'].includes(datatypeName || '');
    if (isExternalTiff) return [TIFF_OPTION];
    if (
        dataset?.storage === 'external' &&
        ['neuro/mask', 'neuro/microscopy/nifti'].includes(datatypeName || '') &&
        !options.some((option) => option.ui === 'niivue')
    ) {
        return [
            ...options,
            { _id: 'external-niivue', ui: 'niivue', name: 'Niivue', desc: 'View this NIfTI volume directly.' },
        ];
    }
    return options;
}

export function buildDatasetPool(
    projectCompatibleDatasets: IDataset[],
    availableDatasets: IDataset[] | undefined,
    dataset: IDataset | undefined
): IDataset[] {
    const seeded = [...projectCompatibleDatasets, ...(availableDatasets || [])];
    if (dataset) seeded.push(dataset);

    const deduped = new Map<string, IDataset>();
    seeded.forEach((item) => {
        const key = getDatasetId(item);
        if (!deduped.has(key)) deduped.set(key, item);
    });

    return [...deduped.values()];
}

export function findCompatibleDatasets(datasetPool: IDataset[], selectedDataset: IDataset | undefined): IDataset[] {
    if (!selectedDataset) return [];

    const selectedSubject = getDatasetSubject(selectedDataset);
    if (!selectedSubject) return [selectedDataset];

    const matching = datasetPool.filter((candidate) => areDatasetsViewerCompatible(selectedDataset, candidate));
    if (matching.length === 0) return [selectedDataset];
    return matching;
}

export function pickSelectedDatasets(selectedDatasetIds: string[], compatibleDatasets: IDataset[]): IDataset[] {
    return selectedDatasetIds
        .map((datasetId) => compatibleDatasets.find((item) => getDatasetId(item) === datasetId))
        .filter((item): item is IDataset => !!item);
}

export function buildBossDBOverlayPath(selectedDatasetsForView: IDataset[]): string | null {
    if (selectedDatasetsForView.length < 2) return null;

    const channels = selectedDatasetsForView.map((item) => {
        if (item.storage !== 'external' || item.storage_config?.provider !== 'bossdb') return null;
        const locator = item.storage_config.locator as
            | { collection?: unknown; experiment?: unknown; channel?: unknown }
            | undefined;
        const access = item.storage_config.access as { cloudpath?: unknown } | undefined;
        const channel = item.storage_config.channel as { type?: unknown } | undefined;
        if (
            typeof locator?.collection !== 'string' ||
            typeof locator.experiment !== 'string' ||
            typeof access?.cloudpath !== 'string'
        ) {
            return null;
        }

        const rawType = String(channel?.type || item.datatype_tags?.[0] || '').toLowerCase();
        return {
            collection: locator.collection,
            experiment: locator.experiment,
            cloudpath: access.cloudpath,
            name: typeof locator.channel === 'string' ? locator.channel : item.desc || 'BossDB channel',
            type: ['annotation', 'segmentation'].includes(rawType) ? ('segmentation' as const) : ('image' as const),
        };
    });
    if (channels.some((channel) => !channel)) return null;

    const resolvedChannels = channels.filter((channel): channel is NonNullable<typeof channel> => !!channel);
    const spatialKey = `${resolvedChannels[0].collection}/${resolvedChannels[0].experiment}`;
    if (resolvedChannels.some((channel) => `${channel.collection}/${channel.experiment}` !== spatialKey)) {
        return null;
    }
    if (!resolvedChannels.some((channel) => channel.type === 'image')) return null;

    return generateBossDBOverlayNeuroglancerUrl(resolvedChannels);
}

export function buildComparisonCodes(compatibleDatasets: IDataset[]): Record<string, ComparisonCode> {
    const grouped = new Map<string, IDataset[]>();

    compatibleDatasets.forEach((item) => {
        const groupKey = `${getDatasetSubject(item)}::${getDatasetDatatypeKey(item)}`;
        const groupItems = grouped.get(groupKey) || [];
        groupItems.push(item);
        grouped.set(groupKey, groupItems);
    });

    const map: Record<string, ComparisonCode> = {};
    grouped.forEach((items) => {
        if (items.length <= 1) return;

        items.forEach((item, index) => {
            const datasetId = getDatasetId(item);
            map[datasetId] = {
                index: index + 1,
                color: DATASET_COMPARE_CODE_COLORS[index % DATASET_COMPARE_CODE_COLORS.length],
            };
        });
    });

    return map;
}

export function buildCompatibleDatasetById(
    viewerDatasetCache: Record<string, IDataset>,
    compatibleDatasets: IDataset[]
): Map<string, IDataset> {
    const byId = new Map<string, IDataset>();
    Object.entries(viewerDatasetCache).forEach(([id, item]) => {
        byId.set(id, item);
    });
    compatibleDatasets.forEach((item) => {
        byId.set(getDatasetId(item), item);
    });
    return byId;
}

export function listRenderedDatasetIds(
    viewerDatasetCache: Record<string, IDataset>,
    viewerFrames: Record<string, DatasetViewerFrameState>,
    selectedDatasetIds: string[]
): string[] {
    const ids = new Set<string>();

    Object.keys(viewerDatasetCache).forEach((datasetId) => {
        ids.add(datasetId);
    });

    Object.entries(viewerFrames).forEach(([datasetId, frame]) => {
        if (
            frame.path ||
            frame.directNiiVue ||
            frame.directTiff ||
            frame.directJson ||
            frame.directAws ||
            frame.loading ||
            frame.error
        ) {
            ids.add(datasetId);
        }
    });

    selectedDatasetIds.forEach((datasetId) => {
        ids.add(datasetId);
    });

    return Array.from(ids);
}

export function buildModalTitle({
    title,
    selectedDataset,
    bossDBOverlayPath,
    panelCount,
    selectedDatasetsForView,
}: {
    title: string;
    selectedDataset: IDataset | undefined;
    bossDBOverlayPath: string | null;
    panelCount: number;
    selectedDatasetsForView: IDataset[];
}): string {
    if (!selectedDataset) return title;
    if (bossDBOverlayPath) return `${title} - ${panelCount} overlaid channels`;
    if (panelCount <= 1 && selectedDatasetsForView[0]) {
        return `${title} - ${getDatasetHeaderLabel(selectedDatasetsForView[0])}`;
    }
    if (panelCount > 1) {
        return `${title} - Comparing ${panelCount} datasets`;
    }
    return title;
}

export function buildPanelGridTemplate(
    focusedDatasetId: string | null,
    panelCount: number
): { gridTemplateColumns: string; gridTemplateRows: string } {
    if (focusedDatasetId) {
        return {
            gridTemplateColumns: '1fr',
            gridTemplateRows: '1fr',
        };
    }

    if (panelCount <= 1) {
        return {
            gridTemplateColumns: '1fr',
            gridTemplateRows: '1fr',
        };
    }
    if (panelCount === 2) {
        return {
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr',
        };
    }
    if (panelCount === 3) {
        return {
            gridTemplateColumns: '1fr 1fr',
            gridTemplateRows: '1fr 1.2fr',
        };
    }
    return {
        gridTemplateColumns: '1fr 1fr',
        gridTemplateRows: '1fr 1fr',
    };
}

export const formatViewerFrameError = (viewerName: string) =>
    `Viewer failed to load (${viewerName}). Try again or open in a new window.`;

export function readStoredJwt(): string | null {
    if (typeof localStorage === 'undefined' || !localStorage) return null;
    return localStorage.getItem('jwt');
}

export function buildDirectVizFileUrl(datasetId: string, fileName: string): string {
    const encodedPath = fileName.split('/').map(encodeURIComponent).join('/');
    const token = readStoredJwt();
    const query = token ? `?at=${encodeURIComponent(token)}` : '';
    return `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${datasetId}/viz-file/${encodedPath}${query}`;
}

export function buildViewerPath(
    task: ITask,
    datatype: IDataType | undefined,
    subdir: string | undefined,
    files: ViewerFiles,
    option: IDatatypeVisualizerOption
): string {
    let path = `${(import.meta.env.VITE_LEGACY_UI_URL || 'https://brainlife.io').replace(/\/$/, '')}${option.docker ? '/novnc/' : '/view/'}${task._id}/${option.ui}/${btoa(datatype?.name || '')}`;
    if (subdir) path = `${path}/${subdir}`;

    const uiConfig = {
        task_id: task._id,
        type: option.ui,
        datatype: datatype?.name,
        subdir: subdir,
        files: files,
    };

    path = `${path}#${btoa(JSON.stringify(uiConfig))}`;
    return path;
}

export function awsOutputSource(
    task: ITask,
    subdir: string | undefined,
    files: ViewerFiles,
    option: IDatatypeVisualizerOption
): AwsBatchOutputSource | undefined {
    if (!task.aws_job_id || !task._id || (option.ui !== 'html' && option.ui !== 'raw')) return undefined;
    return {
        taskId: task._id,
        subdir,
        mode: option.ui,
        entry: typeof files?.index === 'string' ? files.index : 'index.html',
    };
}

export function resolveNeurosiftUrl(targetDataset: IDataset): string | null {
    if (targetDataset.storage !== 'external') return null;
    const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
    if (datatypeName !== 'neuro/nwb') return null;

    const provider = targetDataset.storage_config?.provider;
    const locator = targetDataset.storage_config?.locator as
        | { asset_id?: unknown; dandiset?: unknown; version?: unknown }
        | undefined;
    const access = targetDataset.storage_config?.access as { url?: unknown } | undefined;
    let nwbUrl = typeof access?.url === 'string' && access.url.startsWith('https://') ? access.url : null;

    // Keep the DANDI identity in the URL so Neurosift can resolve relative
    // external_file entries (for example, videos adjacent to the NWB asset).
    if (provider === 'dandi' && typeof locator?.asset_id === 'string' && locator.asset_id) {
        nwbUrl = `https://api.dandiarchive.org/api/assets/${encodeURIComponent(locator.asset_id)}/download/`;
    }
    if (provider === 'ember' && typeof locator?.asset_id === 'string' && locator.asset_id) {
        nwbUrl = `https://api-dandi.emberarchive.org/api/assets/${encodeURIComponent(locator.asset_id)}/download/`;
    }

    if (!nwbUrl) {
        throw new Error('This NWB reference does not have a usable provider URL');
    }

    const archiveContext = new URLSearchParams();
    if (typeof locator?.dandiset === 'string' && locator.dandiset) {
        archiveContext.set('dandisetId', locator.dandiset);
    }
    if (typeof locator?.version === 'string' && locator.version) {
        archiveContext.set('dandisetVersion', locator.version);
    }
    const contextQuery = archiveContext.toString();
    return `${NEUROSIFT_BASE_URL}/?p=/nwb&url=${encodeURIComponent(nwbUrl)}${contextQuery ? `&${contextQuery}` : ''}`;
}

export function resolveBossDBNeuroglancerUrl(targetDataset: IDataset): { path: string } | null {
    if (targetDataset.storage !== 'external' || targetDataset.storage_config?.provider !== 'bossdb') {
        return null;
    }
    const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
    if (datatypeName !== 'neuro/bossdb') return null;

    const access = targetDataset.storage_config?.access as { cloudpath?: unknown } | undefined;
    const locator = targetDataset.storage_config?.locator as { channel?: unknown } | undefined;
    const channel = targetDataset.storage_config?.channel as { type?: unknown } | undefined;
    if (typeof access?.cloudpath !== 'string') {
        throw new Error('This BossDB channel has no public CloudVolume source');
    }

    const layerType = ['annotation', 'segmentation'].includes(String(channel?.type).toLowerCase())
        ? 'segmentation'
        : 'image';
    const channelName = typeof locator?.channel === 'string' ? locator.channel : targetDataset.desc || 'BossDB channel';
    return { path: generateBossDBNeuroglancerUrl(access.cloudpath, channelName, layerType) };
}

export function updateOmeZarrFrameDisplay(
    current: Record<string, DatasetViewerFrameState>,
    datasetId: string,
    update: Partial<OmeZarrDisplaySettings>
): Record<string, DatasetViewerFrameState> {
    const frame = current[datasetId];
    if (!frame?.omeZarr) return current;
    const display = { ...frame.omeZarr.display, ...update };
    return {
        ...current,
        [datasetId]: {
            ...frame,
            path: generateOmeZarrNeuroglancerUrl(frame.omeZarr.source, {
                metadata: frame.omeZarr.metadata,
                display,
            }),
            omeZarr: { ...frame.omeZarr, display },
            reloadToken: (frame.reloadToken || 0) + 1,
        },
    };
}

export function resetOmeZarrFrameContrast(
    current: Record<string, DatasetViewerFrameState>,
    datasetId: string
): Record<string, DatasetViewerFrameState> {
    const frame = current[datasetId];
    if (!frame?.omeZarr) return current;
    return {
        ...current,
        [datasetId]: {
            ...frame,
            path: generateOmeZarrNeuroglancerUrl(frame.omeZarr.source, {
                metadata: frame.omeZarr.metadata,
                display: frame.omeZarr.display,
            }),
            reloadToken: (frame.reloadToken || 0) + 1,
        },
    };
}
