import JsonDatatypeViewer from './JsonDatatypeViewer';
import { JSON_VIEWER_UI, isJsonViewerFile, jsonTaskFiles, JsonViewerFile } from '@/domains/datatype/jsonViewer';
import { signedTaskFile } from '@/domains/awsBatch/awsBatchOutput';
import { stagedTractSource } from '@/lib/stagedTract.utils';
import { stagedNiftiSource } from '@/lib/stagedNifti.utils';
import AwsBatchOutputViewer, { AwsBatchOutputSource } from './AwsBatchOutputViewer';
import useStageData from '@/domains/dataset/useStageData';
import axiosInstance from '@/app/axios.config';
import useCreateInstance from '@/domains/instance/useCreateInstance';
import useGetDataTypeById from '@/domains/datatype/useGetDataTypeById';
import useGetStagedTaskByDatasetIdImperative from '@/domains/dataset/useGetStagedTaskByDatasetIdImperative';
import useGetTaskFilesByTaskIdImperative from '@/domains/taskFile/useGetTaskFilesByTaskIdImperative';
import useGetTasksImperative from '@/domains/task/useGetTasksImperative';
import { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import neurosiftLogo from '@/assets/neurosift.png';
import jsonViewerLogo from '@/assets/json-viewer.svg';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { ITask, ITaskOutput } from '@/domains/instance/Instance.model';
import {
    Alert,
    Box,
    Button,
    ButtonOwnProps,
    CircularProgress,
    IconButton,
    Menu,
    MenuItem,
    Modal,
    Tooltip,
    Typography,
} from '@mui/material';
import { Image as ImageIcon, Monitor, Server, SlidersHorizontal } from 'lucide-react';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { projectQueries } from '@/domains/project/projectQueries';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { referenceDatasetView, referenceSourceProjectId } from '@/domains/dataset/referenceDataset';
import { getId } from '@/lib/mongoId';
import { generateZarrVectorsViewerUrl, isZarrVectorsDatatype, ZARR_VECTORS_UI } from './zarrVectors.utils';
import { externalNiftiSource, externalNiftiViewerUrl, externalNiftiNeuroglancerUrl } from './externalNifti.utils';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { Close, OpenInFull, OpenInNew, ViewSidebar } from '@mui/icons-material';
import DatasetViewerSidebar from './DatasetViewerSidebar';
import NiiVueViewer from '@/ui/NiiVue/NiiVueViewer';
import TiffImageViewer from '@/ui/TiffImageViewer';
import {
    buildPublicS3ObjectUrl,
    buildPublicS3StoreUrl,
    generateBossDBNeuroglancerUrl,
    generateBossDBOverlayNeuroglancerUrl,
    generateOmeZarrNeuroglancerUrl,
    getDefaultOmeZarrDisplaySettings,
    inspectOmeZarrDisplayMetadata,
    OmeZarrDisplayMetadata,
    OmeZarrDisplaySettings,
} from '@/lib/neuroglancer.utils';
import {
    areDatasetsViewerCompatible,
    getDatasetDatatypeKey,
    getDatasetHeaderLabel,
    getDatasetId,
    getDatasetSubject,
} from './DatasetViewerSidebar.helpers';

interface ViewerModalState {
    isOpen: boolean;
    path: string;
    title: string;
}

type ViewerFiles = Record<string, unknown> | null | undefined;
type DatasetViewerSource = { subdir?: string; task?: ITask; files?: ViewerFiles };
type DirectNiiVueSource = {
    fileUrl: string;
    fileName: string;
    isMask?: boolean;
    isCsd?: boolean;
    isOmeZarr?: boolean;
    meshSources?: { url: string; name: string; size?: number }[];
    meshCollectionLabel?: string;
};
type DirectTiffSource = { fileUrl: string; fileName: string; fileSize?: number };
type DatasetViewerFrameState = {
    path?: string;
    directNiiVue?: DirectNiiVueSource;
    directTiff?: DirectTiffSource;
    directJson?: JsonViewerFile[];
    directAws?: AwsBatchOutputSource;
    omeZarr?: {
        source: string;
        metadata: OmeZarrDisplayMetadata;
        display: OmeZarrDisplaySettings;
    };
    reloadToken?: number;
    loading: boolean;
    error: string | null;
};

const MAX_COMPARE_DATASETS = 4;
const NEUROSIFT_OPTION: IDatatypeVisualizerOption = {
    _id: 'external-neurosift',
    ui: 'neurosift',
    name: 'Neurosift',
    avatar: neurosiftLogo,
    desc: 'Explore this NWB file without downloading it.',
};
const NEUROSIFT_BASE_URL = 'https://neurosift.app';
const TIFF_OPTION: IDatatypeVisualizerOption = {
    _id: 'external-tiff',
    ui: 'tiff',
    name: 'TIFF Viewer',
    desc: 'Inspect this TIFF directly from project storage.',
};
const NEUROGLANCER_UI_IDS = new Set(['neuroglancer', 'zarrview']);
// Volume web tools must retain their selected viewer instead of being rendered in Niivue.
const DIRECT_NIIVUE_UIS = new Set(['niivue', 'tractview', 'surfaces']);
const VOLUME_EXTENSIONS = ['.nii', '.nii.gz', '.nrrd', '.mgh', '.mgz'];
const MESH_EXTENSIONS = ['.tck', '.trk', '.vtk', '.gii', '.mz3', '.obj', '.stl', '.ply'];
const DATASET_COMPARE_CODE_COLORS = ['#2563eb', '#d97706', '#059669', '#dc2626', '#7c3aed', '#db2777'];

const formatViewerFrameError = (viewerName: string) =>
    `Viewer failed to load (${viewerName}). Try again or open in a new window.`;

function readStoredJwt(): string | null {
    if (typeof localStorage === 'undefined' || !localStorage) return null;
    return localStorage.getItem('jwt');
}

const VisualizeDatatypeButton = forwardRef(function VisualizeDatatypeButton(
    {
        dataset: rawDataset, // either dataset OR runConfigs
        runConfigs, // either dataset OR runConfigs
        availableDatasets: rawAvailableDatasets,
        openInModal = false,
        children,
        menuAnchorEl,
        onMenuClose,
        hideTrigger = false,
        ...buttonProps
    }: {
        dataset?: IDataset | undefined;
        runConfigs?: { task?: ITask; output?: ITaskOutput };
        availableDatasets?: IDataset[];
        openInModal?: boolean;
        menuAnchorEl?: HTMLElement | null;
        onMenuClose?: () => void;
        hideTrigger?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const dataset = useMemo(() => referenceDatasetView(rawDataset), [rawDataset]);
    const availableDatasets = useMemo(
        () => rawAvailableDatasets?.map((item) => referenceDatasetView(item)!),
        [rawAvailableDatasets]
    );
    const queryClient = useQueryClient();
    const datasetProjectId = useMemo(
        () => getId(dataset?.project) ?? getId(availableDatasets?.[0]?.project),
        [availableDatasets, dataset?.project]
    );
    const { data: project } = useQuery(projectQueries.detail(datasetProjectId));
    const { mutateAsync: getExistingStagedTaskIfExists, isPending: getStagedTaskIsPending } =
        useGetStagedTaskByDatasetIdImperative();
    const { mutateAsync: findTaskByParams, isPending: findTaskByParamsIsPending } = useGetTasksImperative();
    const { mutateAsync: stage, isPending: stageDataIsPending } = useStageData();
    const { mutateAsync: getTaskFiles, isPending: getTaskFilesIsPending } = useGetTaskFilesByTaskIdImperative();
    const { mutateAsync: createNewInstance, isPending: createNewInstanceIsPending } = useCreateInstance();

    // Project data table rows carry the datatype as an id; load it (with its viewers) like a run output's.
    const datasetDatatypeId = typeof dataset?.datatype === 'string' ? dataset.datatype : undefined;
    const { data: outputDatatype, isLoading } = useGetDataTypeById(runConfigs?.output?.datatype ?? datasetDatatypeId);

    const visualizerOptions = useMemo(() => {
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
    }, [dataset, datasetDatatypeId, outputDatatype, runConfigs]);

    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [viewerModal, setViewerModal] = useState<ViewerModalState>({
        isOpen: false,
        path: '',
        title: '',
    });
    const [selectedDataset, setSelectedDataset] = useState<IDataset | undefined>(dataset);
    const [selectedDatasetIds, setSelectedDatasetIds] = useState<string[]>(dataset ? [getDatasetId(dataset)] : []);
    const [selectedOption, setSelectedOption] = useState<IDatatypeVisualizerOption | null>(null);
    const [viewerIsLoading, setViewerIsLoading] = useState(false);
    const viewerRequest = useRef(0);
    useEffect(
        () => () => {
            viewerRequest.current += 1;
        },
        []
    );
    const [directJson, setDirectJson] = useState<JsonViewerFile[]>();
    const [directTaskNiiVue, setDirectTaskNiiVue] = useState<DirectNiiVueSource>();
    const [directAws, setDirectAws] = useState<AwsBatchOutputSource>();
    const [viewerError, setViewerError] = useState<string | null>(null);
    const [viewerFrames, setViewerFrames] = useState<Record<string, DatasetViewerFrameState>>({});
    const [viewerDatasetCache, setViewerDatasetCache] = useState<Record<string, IDataset>>({});
    const [focusedDatasetId, setFocusedDatasetId] = useState<string | null>(null);
    const [showSidebar, setShowSidebar] = useState(true);
    const [isPresentationMode, setIsPresentationMode] = useState(false);
    const [displayMenuAnchor, setDisplayMenuAnchor] = useState<HTMLElement | null>(null);
    const [displayMenuDatasetId, setDisplayMenuDatasetId] = useState<string | null>(null);
    const panelFocusToggleRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const pendingFocusRestoreDatasetIdRef = useRef<string | null>(null);
    const previousFocusedDatasetIdRef = useRef<string | null>(null);

    const rootDatasetId = useMemo(() => (dataset ? getDatasetId(dataset) : null), [dataset]);
    const previousRootDatasetIdRef = useRef<string | null>(rootDatasetId);

    const comparisonDatatypeId = getId(dataset?.datatype);
    const { data: projectCompatibleDatasets = [] } = useQuery({
        ...datasetQueries.project.viewerCompatible(datasetProjectId, comparisonDatatypeId),
        enabled: !!selectedOption && !!datasetProjectId && !!comparisonDatatypeId,
    });

    useEffect(() => {
        if (previousRootDatasetIdRef.current === rootDatasetId) return;

        previousRootDatasetIdRef.current = rootDatasetId;
        setSelectedDataset(dataset);
        setSelectedDatasetIds(dataset ? [getDatasetId(dataset)] : []);
        setViewerFrames({});
        setViewerDatasetCache({});
        setFocusedDatasetId(null);
        setShowSidebar(true);
        setIsPresentationMode(false);
    }, [dataset, rootDatasetId]);

    useEffect(() => {
        if (!focusedDatasetId) return;
        if (!selectedDatasetIds.includes(focusedDatasetId)) {
            setFocusedDatasetId(null);
        }
    }, [focusedDatasetId, selectedDatasetIds]);

    useEffect(() => {
        const previousFocusedId = previousFocusedDatasetIdRef.current;
        if (previousFocusedId && !focusedDatasetId) {
            const restoreId = pendingFocusRestoreDatasetIdRef.current || previousFocusedId;
            const restoreButton = panelFocusToggleRefs.current[restoreId];
            if (restoreButton) {
                restoreButton.focus();
            }
            pendingFocusRestoreDatasetIdRef.current = null;
        }

        previousFocusedDatasetIdRef.current = focusedDatasetId;
    }, [focusedDatasetId]);

    const datasetPool = useMemo(() => {
        const seeded = [...projectCompatibleDatasets, ...(availableDatasets || [])];
        if (dataset) seeded.push(dataset);

        const deduped = new Map<string, IDataset>();
        seeded.forEach((item) => {
            const key = getDatasetId(item);
            if (!deduped.has(key)) deduped.set(key, item);
        });

        return [...deduped.values()];
    }, [availableDatasets, dataset, projectCompatibleDatasets]);

    const compatibleDatasets = useMemo(() => {
        if (!selectedDataset) return [];

        const selectedSubject = getDatasetSubject(selectedDataset);
        if (!selectedSubject) return [selectedDataset];

        const matching = datasetPool.filter((candidate) => areDatasetsViewerCompatible(selectedDataset, candidate));
        if (matching.length === 0) return [selectedDataset];
        return matching;
    }, [datasetPool, selectedDataset]);

    const selectedDatasetsForView = useMemo(() => {
        return selectedDatasetIds
            .map((datasetId) => compatibleDatasets.find((item) => getDatasetId(item) === datasetId))
            .filter((item): item is IDataset => !!item);
    }, [compatibleDatasets, selectedDatasetIds]);

    const bossDBOverlayPath = useMemo(() => {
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
    }, [selectedDatasetsForView]);

    const comparisonCodesByDatasetId = useMemo(() => {
        const grouped = new Map<string, IDataset[]>();

        compatibleDatasets.forEach((item) => {
            const groupKey = `${getDatasetSubject(item)}::${getDatasetDatatypeKey(item)}`;
            const groupItems = grouped.get(groupKey) || [];
            groupItems.push(item);
            grouped.set(groupKey, groupItems);
        });

        const map: Record<string, { index: number; color: string }> = {};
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
    }, [compatibleDatasets]);

    const selectedDatasetIdSet = useMemo(() => new Set(selectedDatasetIds), [selectedDatasetIds]);
    useEffect(() => {
        if (compatibleDatasets.length === 0) return;

        setViewerDatasetCache((current) => {
            let changed = false;
            const next = { ...current };
            compatibleDatasets.forEach((item) => {
                const id = getDatasetId(item);
                if (next[id] !== item) {
                    next[id] = item;
                    changed = true;
                }
            });

            return changed ? next : current;
        });
    }, [compatibleDatasets]);

    const compatibleDatasetById = useMemo(() => {
        const byId = new Map<string, IDataset>();
        Object.entries(viewerDatasetCache).forEach(([id, item]) => {
            byId.set(id, item);
        });
        compatibleDatasets.forEach((item) => {
            byId.set(getDatasetId(item), item);
        });
        return byId;
    }, [compatibleDatasets, viewerDatasetCache]);
    const renderedDatasetIds = useMemo(() => {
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
    }, [selectedDatasetIds, viewerDatasetCache, viewerFrames]);

    const closeViewerModal = () => {
        viewerRequest.current += 1;
        setDirectTaskNiiVue(undefined);
        setDirectJson(undefined);
        setDirectAws(undefined);
        setViewerModal({ isOpen: false, path: '', title: '' });
        setViewerError(null);
        setViewerIsLoading(false);
        setViewerFrames({});
        setViewerDatasetCache({});
        setFocusedDatasetId(null);
        setShowSidebar(true);
        setIsPresentationMode(false);
    };

    const handleViewerModalClose = (_event: object, reason: 'backdropClick' | 'escapeKeyDown') => {
        if (reason === 'backdropClick') return;
        if (reason === 'escapeKeyDown' && focusedDatasetId) {
            pendingFocusRestoreDatasetIdRef.current = focusedDatasetId;
            setFocusedDatasetId(null);
            return;
        }
        closeViewerModal();
    };

    const setViewerFrameState = (datasetId: string, next: Partial<DatasetViewerFrameState>) => {
        setViewerFrames((current) => ({
            ...current,
            [datasetId]: {
                path: current[datasetId]?.path,
                directNiiVue: current[datasetId]?.directNiiVue,
                directTiff: current[datasetId]?.directTiff,
                directJson: current[datasetId]?.directJson,
                omeZarr: current[datasetId]?.omeZarr,
                reloadToken: current[datasetId]?.reloadToken,
                loading: current[datasetId]?.loading ?? false,
                error: current[datasetId]?.error ?? null,
                ...next,
            },
        }));
    };

    const buildDirectVizFileUrl = (datasetId: string, fileName: string) => {
        const encodedPath = fileName.split('/').map(encodeURIComponent).join('/');
        const token = readStoredJwt();
        const query = token ? `?at=${encodeURIComponent(token)}` : '';
        return `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${datasetId}/viz-file/${encodedPath}${query}`;
    };

    const resolveNeurosiftUrl = (targetDataset: IDataset) => {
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
    };

    const resolveDirectNiiVueSource = async (
        targetDataset: IDataset,
        option: IDatatypeVisualizerOption
    ): Promise<DirectNiiVueSource | null> => {
        if (
            !targetDataset._id ||
            (targetDataset.storage !== 's3fs' && targetDataset.storage !== 's3fs-embargo') ||
            option.docker ||
            !option.ui ||
            !DIRECT_NIIVUE_UIS.has(option.ui)
        ) {
            return null;
        }

        const response = await axiosInstance.get<{ files: { name: string; size?: number }[] }>(
            `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${targetDataset._id}/viz-list`
        );
        const files = response.data.files || [];
        const lowerName = (name: string) => name.toLowerCase();
        const isMeshViewer =
            option.ui === 'tractview' ||
            option.ui === 'surfaces' ||
            (option.ui === 'niivue' &&
                typeof targetDataset.datatype !== 'string' &&
                ['neuro/track/tck', 'neuro/tcks'].includes(targetDataset.datatype?.name || ''));

        if (isMeshViewer) {
            const meshes = files.filter((file) =>
                MESH_EXTENSIONS.some((extension) => lowerName(file.name).endsWith(extension))
            );
            if (!meshes.length) return null;
            return {
                fileUrl: '',
                fileName: targetDataset.desc || 'mesh data',
                meshSources: meshes.map((file) => ({
                    name: file.name,
                    size: file.size,
                    url: buildDirectVizFileUrl(targetDataset._id as string, file.name),
                })),
                meshCollectionLabel: option.ui === 'surfaces' ? 'Surfaces' : 'Tracts',
            };
        }

        const isCsd = typeof targetDataset.datatype !== 'string' && targetDataset.datatype?.name === 'neuro/csd';
        const csdVolumes = files
            .filter((file) => /(?:^|\/)lmax(2|4|6|8|10|12|14)\.nii(?:\.gz)?$/i.test(file.name))
            .sort((a, b) => Number(b.name.match(/lmax(\d+)/i)?.[1]) - Number(a.name.match(/lmax(\d+)/i)?.[1]));
        if (isCsd && !csdVolumes.length) throw new Error('No CSD coefficient volume found');
        const volume = isCsd
            ? csdVolumes[0]
            : files.find((file) => VOLUME_EXTENSIONS.some((extension) => lowerName(file.name).endsWith(extension)));
        if (!volume) return null;
        return {
            fileUrl: buildDirectVizFileUrl(targetDataset._id, volume.name),
            fileName: volume.name,
            isCsd,
        };
    };

    const resolveOmeZarrStoreUrl = async (targetDataset: IDataset) => {
        if (targetDataset.storage !== 'external' || targetDataset.storage_config?.provider !== 's3-project') {
            return null;
        }
        const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
        if (datatypeName !== 'neuro/ome-zarr') return null;

        const files = targetDataset.storage_config?.files as
            | { id?: string; kind?: string; source_path?: string }[]
            | undefined;
        const store = files?.find((file) => file.kind === 'prefix' && typeof file.source_path === 'string');
        if (!store?.source_path) throw new Error('This OME-Zarr dataset has no registered store root');

        const locator = targetDataset.storage_config?.locator as { bucket?: string } | undefined;
        const sourceProjectId = referenceSourceProjectId(targetDataset);
        if (!sourceProjectId) throw new Error('Reference input has no source project');
        const datasetProject = await queryClient.fetchQuery(projectQueries.detail(sourceProjectId));
        const bucket = locator?.bucket || datasetProject?.storage_config?.bucket;
        const projectPrefix = datasetProject?.storage_config?.prefix || datasetProject?._id;
        if (!bucket || !projectPrefix) throw new Error('This OME-Zarr dataset has no accessible S3 location');

        const normalizedProjectPrefix = projectPrefix.endsWith('/') ? projectPrefix : `${projectPrefix}/`;
        const storeUrl = buildPublicS3StoreUrl(bucket, `${normalizedProjectPrefix}${store.source_path}`);
        return storeUrl;
    };

    const resolveOmeZarrNeuroglancerUrl = async (targetDataset: IDataset) => {
        const storeUrl = await resolveOmeZarrStoreUrl(targetDataset);
        if (!storeUrl) return null;
        const metadata = await inspectOmeZarrDisplayMetadata(storeUrl);
        if (!metadata) return { path: generateOmeZarrNeuroglancerUrl(storeUrl) };
        const display = getDefaultOmeZarrDisplaySettings(metadata);
        return {
            path: generateOmeZarrNeuroglancerUrl(storeUrl, { metadata, display }),
            omeZarr: { source: storeUrl, metadata, display },
        };
    };

    const resolveBossDBNeuroglancerUrl = (targetDataset: IDataset) => {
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
        const channelName =
            typeof locator?.channel === 'string' ? locator.channel : targetDataset.desc || 'BossDB channel';
        return { path: generateBossDBNeuroglancerUrl(access.cloudpath, channelName, layerType) };
    };

    const resolveDirectTiffSource = async (targetDataset: IDataset): Promise<DirectTiffSource | null> => {
        if (targetDataset.storage !== 'external' || targetDataset.storage_config?.provider !== 's3-project') {
            return null;
        }
        const datatypeName = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype?.name;
        if (!['tif', 'tiff', 'neuro/tif', 'neuro/tiff'].includes(datatypeName || '')) return null;

        const files = targetDataset.storage_config?.files as
            | { id?: string; kind?: string; source_path?: string; access?: { url?: string } }[]
            | undefined;
        const source = files?.find((file) => file.kind === 'object' && typeof file.source_path === 'string');
        if (!source?.source_path) throw new Error('This TIFF dataset has no registered source object');

        const locator = targetDataset.storage_config?.locator as { bucket?: string } | undefined;
        const sourceProjectId = referenceSourceProjectId(targetDataset);
        if (!sourceProjectId) throw new Error('Reference input has no source project');
        const datasetProject = await queryClient.fetchQuery(projectQueries.detail(sourceProjectId));
        const bucket = locator?.bucket || datasetProject?.storage_config?.bucket;
        const projectPrefix = datasetProject?.storage_config?.prefix || datasetProject?._id;
        if (!bucket || !projectPrefix) throw new Error('This TIFF dataset has no accessible S3 location');

        const normalizedPrefix = projectPrefix.endsWith('/') ? projectPrefix : `${projectPrefix}/`;
        return {
            fileUrl: buildPublicS3ObjectUrl(bucket, `${normalizedPrefix}${source.source_path}`),
            fileName: source.source_path.split('/').at(-1) || source.source_path,
            fileSize: targetDataset.size,
        };
    };

    const searchForExistingStagedTask = async (
        targetDataset: IDataset,
        preferBatchOutput = false
    ): Promise<DatasetViewerSource> => {
        if (!targetDataset?._id) throw new Error('No dataset id');
        const findOriginal = async (): Promise<DatasetViewerSource> => {
            const originalTaskId = targetDataset.prov?.task?._id;
            if (!originalTaskId) return {};
            const tasks = await findTaskByParams({
                find: { _id: originalTaskId, status: ETaskStatus.FINISHED },
                limit: 1,
            });
            const task = tasks[0];
            const output = task?.config?._outputs?.find((item) => item.id === targetDataset.prov?.output_id);
            if (!task || !output) return {};
            return { task, subdir: targetDataset.prov?.subdir || output.subdir, files: output.files };
        };

        // A previously staged copy must not override the original Batch output.
        // Provenance snapshots omit aws_job_id, so resolve the authoritative task.
        const original = preferBatchOutput ? await findOriginal() : undefined;
        if (original?.task?.aws_job_id) return original;

        const staged = await getExistingStagedTaskIfExists(targetDataset._id);
        const output = staged?.config?._outputs?.find(
            (item) => item.dataset_id === targetDataset._id || item.id === targetDataset._id
        );
        if (staged && output) return { task: staged, subdir: output.subdir, files: output.files };
        return original ?? (await findOriginal());
    };

    const isTaskAccessible = async (taskId: string) => {
        try {
            await getTaskFiles(taskId);
            return true;
        } catch {
            return false;
        }
    };

    const stageData = async (targetDataset: IDataset) => {
        if (!targetDataset?._id || !targetDataset.project) throw new Error('No dataset id');
        const newInstanceRes = await createNewInstance({
            description: '',
            name: 'brainlife.download',
            groupId: project?.group_id,
        });
        if (!newInstanceRes._id) throw new Error('No instance id');
        const res = await stage({
            instanceId: newInstanceRes._id,
            datasetIds: [targetDataset._id],
        });
        return res.data.task;
    };

    const taskJsonFiles = async (
        task: ITask,
        datatype?: IDataType,
        subdir?: string,
        files?: ViewerFiles
    ): Promise<JsonViewerFile[]> => {
        if (!task._id) throw new Error('No task id');
        return Promise.all(
            jsonTaskFiles(datatype, files).map(async (name) => {
                if (/^https:\/\//i.test(name)) return { name, url: name };
                if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(name)) throw new Error('Unsupported JSON file URL');
                const path = [subdir, name].filter(Boolean).join('/');
                if (task.aws_job_id) return { name, url: await signedTaskFile(task._id!, path) };
                const encodedPath = path.split('/').map(encodeURIComponent).join('/');
                const token = readStoredJwt();
                return {
                    name,
                    url: `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${encodeURIComponent(task._id!)}/${encodedPath}${token ? `?at=${encodeURIComponent(token)}` : ''}`,
                };
            })
        );
    };

    const stagedNiiVue = async (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ): Promise<DirectNiiVueSource | null> => {
        if (option.docker || option.ui !== 'niivue' || !task._id) return null;
        const options = {
            taskId: task._id,
            datatype: datatype?.name,
            subdir,
            files,
            apiUrl: import.meta.env.VITE_AMARETTI_API_URL,
            token: readStoredJwt(),
        };
        if (['neuro/track/tck', 'neuro/tcks'].includes(datatype?.name || '')) {
            return stagedTractSource({
                ...options,
                listFiles: async (path) => {
                    const response = await axiosInstance.get(`${options.apiUrl}task/ls/${task._id}`, {
                        params: { p: path },
                        timeout: 20000,
                    });
                    return response.data.files || [];
                },
            });
        }
        return stagedNiftiSource(options);
    };

    const buildViewerPath = (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ) => {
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
    };

    const awsOutputSource = (
        task: ITask,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ): AwsBatchOutputSource | undefined => {
        if (!task.aws_job_id || !task._id || (option.ui !== 'html' && option.ui !== 'raw')) return undefined;
        return {
            taskId: task._id,
            subdir,
            mode: option.ui,
            entry: typeof files?.index === 'string' ? files.index : 'index.html',
        };
    };

    const openViewer = async (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ) => {
        const request = viewerRequest.current;
        setViewerModal({ isOpen: true, path: '', title: option.name ?? 'NiiVue' });
        setViewerIsLoading(true);
        let nifti: DirectNiiVueSource | null;
        try {
            if (option.ui === JSON_VIEWER_UI) {
                const jsonFiles = await taskJsonFiles(task, datatype, subdir, files);
                if (request !== viewerRequest.current) return;
                setDirectJson(jsonFiles);
                setDirectAws(undefined);
                setViewerIsLoading(false);
                setViewerError(null);
                return;
            }
            nifti = await stagedNiiVue(task, datatype, subdir, files, option);
        } catch (error) {
            if (request !== viewerRequest.current) return;
            setViewerIsLoading(false);
            setViewerError(error instanceof Error ? error.message : 'Unable to load viewer files');
            return;
        }
        if (request !== viewerRequest.current) return;
        setDirectTaskNiiVue(nifti || undefined);
        if (nifti) {
            setDirectAws(undefined);
            setViewerIsLoading(false);
            setViewerError(null);
            setViewerModal({ isOpen: true, path: '', title: option.name ?? 'NiiVue' });
            return;
        }
        const awsSource = awsOutputSource(task, subdir, files, option);
        setDirectAws(awsSource);
        if (awsSource) {
            setViewerIsLoading(false);
            setViewerError(null);
            setViewerModal({ isOpen: true, path: '', title: option.name ?? option.ui ?? 'Viewer' });
            return;
        }
        const path = buildViewerPath(task, datatype, subdir, files, option);
        setViewerError(null);
        setViewerIsLoading(true);

        if (openInModal) {
            setViewerModal({
                isOpen: true,
                path,
                title: option.name ?? option.ui ?? 'Viewer',
            });
            return;
        }

        window.open(path, `${task._id}.${subdir}.${option.ui}`, 'width=1200,height=800,menubar=no');
    };

    const resolveViewerForDataset = async (targetDataset: IDataset, option: IDatatypeVisualizerOption) => {
        if (!targetDataset._id) throw new Error('No dataset id');
        const targetDatatype = typeof targetDataset.datatype === 'string' ? undefined : targetDataset.datatype;
        if (
            !option.docker &&
            ['niivue', 'papaya', 'volumeviewer', 'zarrview', 'neuroglancer'].includes(option.ui || '')
        ) {
            const source = externalNiftiSource(targetDataset);
            if (source) {
                if (option.ui === 'niivue') return { directNiiVue: source };
                if (NEUROGLANCER_UI_IDS.has(option.ui!)) return { path: externalNiftiNeuroglancerUrl(source) };
                return { path: externalNiftiViewerUrl(targetDataset, option.ui!, source) };
            }
        }

        if (option.ui === ZARR_VECTORS_UI) {
            const sourceProjectId = referenceSourceProjectId(targetDataset);
            const sourceProject =
                targetDataset.storage === 'external' && sourceProjectId
                    ? await queryClient.fetchQuery(projectQueries.detail(sourceProjectId))
                    : undefined;
            return { path: generateZarrVectorsViewerUrl(targetDataset, sourceProject) };
        }

        if (!option.docker && option.ui === 'niivue' && targetDatatype?.name === 'neuro/ome-zarr') {
            const storeUrl = await resolveOmeZarrStoreUrl(targetDataset);
            if (!storeUrl) throw new Error('This OME-Zarr storage source is not supported by NiiVue yet');
            return { directNiiVue: { fileUrl: storeUrl, fileName: targetDataset.desc || 'OME-Zarr', isOmeZarr: true } };
        }

        if (option.ui === 'neurosift') {
            const path = resolveNeurosiftUrl(targetDataset);
            if (path) return { path };
        }

        if (option.ui && NEUROGLANCER_UI_IDS.has(option.ui)) {
            const bossDBViewer = resolveBossDBNeuroglancerUrl(targetDataset);
            if (bossDBViewer) return bossDBViewer;
            const viewer = await resolveOmeZarrNeuroglancerUrl(targetDataset);
            if (viewer) return viewer;
        }

        if (option.ui === 'tiff') {
            const directTiff = await resolveDirectTiffSource(targetDataset);
            if (directTiff) return { directTiff };
        }

        if (option.ui === JSON_VIEWER_UI && ['s3fs', 's3fs-embargo'].includes(targetDataset.storage || '')) {
            const response = await axiosInstance.get<{ files: { name: string }[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${targetDataset._id}/viz-list`
            );
            const names = [...new Set((response.data.files || []).map((file) => file.name).filter(isJsonViewerFile))];
            return {
                directJson: names.map((name) => ({ name, url: buildDirectVizFileUrl(targetDataset._id!, name) })),
            };
        }
        const directNiiVue = await resolveDirectNiiVueSource(targetDataset, option);
        if (directNiiVue) return { directNiiVue };

        const { files, subdir, task } = await searchForExistingStagedTask(
            targetDataset,
            option.ui === 'html' || option.ui === 'raw' || option.ui === JSON_VIEWER_UI
        );

        if (task?._id) {
            if (option.ui === JSON_VIEWER_UI && task.aws_job_id)
                return { directJson: await taskJsonFiles(task, targetDatatype, subdir, files) };
            const awsSource = awsOutputSource(task, subdir, files, option);
            if (awsSource) return { directAws: awsSource };
            const isAccessible = await isTaskAccessible(task._id);
            if (isAccessible) {
                if (option.ui === JSON_VIEWER_UI)
                    return { directJson: await taskJsonFiles(task, targetDatatype, subdir, files) };
                const nifti = await stagedNiiVue(task, targetDatatype, subdir, files, option);
                if (nifti) return { directNiiVue: nifti };
                return { path: buildViewerPath(task, targetDatatype, subdir, files, option) };
            }
        }

        const newStageTask = await stageData(targetDataset);
        if (option.ui === JSON_VIEWER_UI)
            return { directJson: await taskJsonFiles(newStageTask, targetDatatype, targetDataset._id) };
        const nifti = await stagedNiiVue(newStageTask, targetDatatype, targetDataset._id, undefined, option);
        if (nifti) return { directNiiVue: nifti };
        return { path: buildViewerPath(newStageTask, targetDatatype, targetDataset._id, undefined, option) };
    };

    const openViewerForDataset = async (targetDataset: IDataset, option: IDatatypeVisualizerOption) => {
        const datasetId = getDatasetId(targetDataset);
        const request = viewerRequest.current;
        setViewerFrameState(datasetId, { loading: true, error: null });

        try {
            const viewer = await resolveViewerForDataset(targetDataset, option);
            if (request !== viewerRequest.current) return;
            setViewerFrameState(datasetId, { ...viewer, loading: false, error: null });
            setViewerModal((current) => ({
                ...current,
                title: option.name ?? option.ui ?? 'Viewer',
                path: ('path' in viewer && viewer.path) || '',
            }));
        } catch (error) {
            if (request !== viewerRequest.current) return;
            const viewerName = option.name ?? option.ui ?? 'viewer';
            setViewerFrameState(datasetId, {
                loading: false,
                error: error instanceof Error ? `${error.message} (${viewerName})` : formatViewerFrameError(viewerName),
            });
        }
    };

    const closeVisualizerMenu = () => {
        setAnchorEl(null);
        onMenuClose?.();
    };

    const handleVisualizerOpenError = (error: unknown, option: IDatatypeVisualizerOption) => {
        setViewerModal({ isOpen: true, path: '', title: option.name ?? option.ui ?? 'Viewer' });
        setViewerIsLoading(false);
        setViewerError(error instanceof Error ? error.message : 'Unable to open the viewer');
    };

    /**
     * The central entrypoint for opening the visualizer. Either we are given a dataset (like if the user is viewing the datasets page),
     * or runConfigs (if the user ran an app).
     */
    const handleSelectVisualizer = async (option: IDatatypeVisualizerOption) => {
        const request = ++viewerRequest.current;
        closeVisualizerMenu();
        setSelectedOption(option);
        setDirectTaskNiiVue(undefined);
        setDirectJson(undefined);

        if (runConfigs && option.ui !== ZARR_VECTORS_UI) {
            // Task outputs resolve from their task, even when an archived
            // dataset was also supplied by the inventory item.
            setSelectedDataset(undefined);
            setSelectedDatasetIds([]);
            // data is produced directly from the app, we can open the visualizer directly as data is staged/active
            if (!runConfigs.task?._id || !runConfigs.output?.id)
                throw new Error('Tried to open visualizer with runConfigs but none found');

            let viewerTask = runConfigs.task;
            if (
                !viewerTask.aws_job_id &&
                (option.ui === 'html' || option.ui === 'raw' || option.ui === JSON_VIEWER_UI)
            ) {
                setViewerModal({ isOpen: true, path: '', title: option.name ?? option.ui ?? 'Viewer' });
                setDirectAws(undefined);
                setViewerIsLoading(true);
                setViewerError(null);
                try {
                    const tasks = await findTaskByParams({ find: { _id: viewerTask._id }, limit: 1 });
                    if (request !== viewerRequest.current) return;
                    if (!tasks[0]) throw new Error('The task is no longer available.');
                    viewerTask = tasks[0];
                } catch {
                    if (request !== viewerRequest.current) return;
                    setViewerIsLoading(false);
                    setViewerError('Unable to resolve the output task. Please close the viewer and retry.');
                    return;
                }
            }
            await openViewer(
                viewerTask,
                outputDatatype || undefined,
                runConfigs.output.subdir,
                runConfigs.output.files,
                option
            );
        } else {
            // we are given a dataset, the data might not be staged yet
            if (!dataset?._id) throw new Error('No dataset id');

            setSelectedDataset(dataset);
            const rootDatasetId = getDatasetId(dataset);
            setSelectedDatasetIds([rootDatasetId]);
            setViewerFrames({});
            setViewerDatasetCache({ [rootDatasetId]: dataset });
            setFocusedDatasetId(null);
            setShowSidebar(true);
            setIsPresentationMode(false);
            // Show loading and resolution errors inside the modal immediately.
            // Waiting for staging first made failed requests appear to do nothing.
            setViewerModal({ isOpen: true, path: '', title: option.name ?? option.ui ?? 'Viewer' });
            await openViewerForDataset(dataset, option);
        }
    };

    const handleToggleDatasetFromSidebar = async (targetDataset: IDataset) => {
        if (!selectedOption) return;

        const datasetId = getDatasetId(targetDataset);
        const isAlreadySelected = selectedDatasetIdSet.has(datasetId);

        if (isAlreadySelected) {
            if (selectedDatasetIds.length === 1) return;

            const nextIds = selectedDatasetIds.filter((id) => id !== datasetId);
            setSelectedDatasetIds(nextIds);

            if (selectedDataset && getDatasetId(selectedDataset) === datasetId) {
                const fallbackDataset = compatibleDatasets.find((item) => getDatasetId(item) === nextIds[0]);
                if (fallbackDataset) setSelectedDataset(fallbackDataset);
            }
            return;
        }

        if (selectedDatasetIds.length >= MAX_COMPARE_DATASETS) return;

        setSelectedDataset(targetDataset);
        setSelectedDatasetIds((current) => [...current, datasetId]);
        if (viewerFrames[datasetId]?.path || viewerFrames[datasetId]?.loading) return;

        await openViewerForDataset(targetDataset, selectedOption);
    };

    const panelCount = selectedDatasetsForView.length;
    const isDenseCompareView = panelCount >= 3;

    useEffect(() => {
        if (panelCount >= 4) {
            setIsPresentationMode(true);
            return;
        }

        if (panelCount < 3) {
            setIsPresentationMode(false);
        }
    }, [panelCount]);

    const hasLoadingFrames = useMemo(
        () => selectedDatasetIds.some((datasetId) => Boolean(viewerFrames[datasetId]?.loading)),
        [selectedDatasetIds, viewerFrames]
    );

    const modalTitleText = useMemo(() => {
        if (!selectedDataset) return viewerModal.title;
        if (bossDBOverlayPath) return `${viewerModal.title} - ${panelCount} overlaid channels`;
        if (panelCount <= 1 && selectedDatasetsForView[0]) {
            return `${viewerModal.title} - ${getDatasetHeaderLabel(selectedDatasetsForView[0])}`;
        }
        if (panelCount > 1) {
            return `${viewerModal.title} - Comparing ${panelCount} datasets`;
        }
        return viewerModal.title;
    }, [bossDBOverlayPath, panelCount, selectedDataset, selectedDatasetsForView, viewerModal.title]);
    const panelGridSx = useMemo(() => {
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
    }, [focusedDatasetId, panelCount]);

    const primaryModalPath =
        bossDBOverlayPath ||
        (selectedDatasetIds.length > 0 ? viewerFrames[selectedDatasetIds[0]]?.path : undefined) ||
        viewerModal.path;

    const resolvedMenuAnchorEl = menuAnchorEl !== undefined ? menuAnchorEl : anchorEl;
    const isOpen = Boolean(resolvedMenuAnchorEl);

    const displayMenuFrame = displayMenuDatasetId ? viewerFrames[displayMenuDatasetId] : undefined;
    const updateOmeZarrDisplay = (update: Partial<OmeZarrDisplaySettings>) => {
        if (!displayMenuDatasetId) return;
        setViewerFrames((current) => {
            const frame = current[displayMenuDatasetId];
            if (!frame?.omeZarr) return current;
            const display = { ...frame.omeZarr.display, ...update };
            return {
                ...current,
                [displayMenuDatasetId]: {
                    ...frame,
                    path: generateOmeZarrNeuroglancerUrl(frame.omeZarr.source, {
                        metadata: frame.omeZarr.metadata,
                        display,
                    }),
                    omeZarr: { ...frame.omeZarr, display },
                    reloadToken: (frame.reloadToken || 0) + 1,
                },
            };
        });
    };

    const resetOmeZarrContrast = () => {
        if (!displayMenuDatasetId) return;
        setViewerFrames((current) => {
            const frame = current[displayMenuDatasetId];
            if (!frame?.omeZarr) return current;
            return {
                ...current,
                [displayMenuDatasetId]: {
                    ...frame,
                    path: generateOmeZarrNeuroglancerUrl(frame.omeZarr.source, {
                        metadata: frame.omeZarr.metadata,
                        display: frame.omeZarr.display,
                    }),
                    reloadToken: (frame.reloadToken || 0) + 1,
                },
            };
        });
        setDisplayMenuAnchor(null);
    };

    return (
        <>
            <Modal
                open={viewerModal.isOpen}
                onClose={handleViewerModalClose}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Box
                    sx={{
                        width: '95vw',
                        height: '95vh',
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        sx={{
                            p: 2,
                            borderBottom: 1,
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                        }}
                    >
                        <Typography variant="h6" component="div" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {modalTitleText}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {selectedDataset ? (
                                <Button
                                    size="small"
                                    variant={showSidebar ? 'outlined' : 'contained'}
                                    startIcon={<ViewSidebar fontSize="small" />}
                                    aria-label={
                                        showSidebar ? 'Hide dataset comparison panel' : 'Show dataset comparison panel'
                                    }
                                    onClick={() => setShowSidebar((current) => !current)}
                                >
                                    {showSidebar ? 'Hide panel' : 'Show panel'}
                                </Button>
                            ) : null}
                            {selectedDataset ? (
                                <Button
                                    size="small"
                                    variant={isPresentationMode ? 'contained' : 'outlined'}
                                    aria-label={
                                        isPresentationMode ? 'Disable presentation mode' : 'Enable presentation mode'
                                    }
                                    onClick={() => setIsPresentationMode((current) => !current)}
                                >
                                    {isPresentationMode ? 'Exit presentation' : 'Presentation'}
                                </Button>
                            ) : null}
                            <Button
                                size="small"
                                startIcon={<OpenInNew fontSize="small" />}
                                aria-label="Open current viewer in a new window"
                                disabled={!primaryModalPath}
                                onClick={() => {
                                    if (!primaryModalPath) return;
                                    window.open(primaryModalPath, '_blank', 'noopener,noreferrer');
                                }}
                            >
                                Open in new window
                            </Button>
                            <IconButton aria-label="Close viewer modal" onClick={closeViewerModal}>
                                <Close />
                            </IconButton>
                        </Box>
                    </Box>
                    <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                        {selectedDataset && hasLoadingFrames ? (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ px: 2, pt: 0.75, pb: 0.25, display: 'block' }}
                            >
                                Loading selected datasets...
                            </Typography>
                        ) : null}
                        <Box sx={{ display: 'flex', height: '100%', flexDirection: { xs: 'column', md: 'row' } }}>
                            {selectedDataset && showSidebar ? (
                                <DatasetViewerSidebar
                                    datasets={compatibleDatasets}
                                    selectedDatasetIds={selectedDatasetIds}
                                    onToggleDataset={(targetDataset) =>
                                        void handleToggleDatasetFromSidebar(targetDataset)
                                    }
                                    activeViewerOption={selectedOption}
                                    maxSelected={MAX_COMPARE_DATASETS}
                                    compact={isDenseCompareView}
                                    comparisonCodesByDatasetId={comparisonCodesByDatasetId}
                                />
                            ) : null}
                            <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
                                {viewerIsLoading && !selectedDataset && (
                                    <Box
                                        sx={{
                                            position: 'absolute',
                                            inset: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            bgcolor: 'rgba(255,255,255,0.6)',
                                            zIndex: 1,
                                        }}
                                    >
                                        <CircularProgress size={28} />
                                    </Box>
                                )}
                                {viewerError ? (
                                    <Box sx={{ p: 2 }}>
                                        <Alert severity="error">{viewerError}</Alert>
                                    </Box>
                                ) : null}
                                {selectedDataset && bossDBOverlayPath ? (
                                    <iframe
                                        key={bossDBOverlayPath}
                                        title={`${viewerModal.title || 'Neuroglancer'} - BossDB overlay`}
                                        src={bossDBOverlayPath}
                                        style={{ width: '100%', height: '100%', border: 'none' }}
                                        allow="clipboard-read; clipboard-write; fullscreen"
                                    />
                                ) : selectedDataset ? (
                                    <Box
                                        sx={{
                                            display: 'grid',
                                            ...panelGridSx,
                                            gap: isPresentationMode ? 0.25 : isDenseCompareView ? 0.5 : 1,
                                            p: isPresentationMode ? 0.25 : isDenseCompareView ? 0.5 : 1,
                                            height: '100%',
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        {renderedDatasetIds.map((itemId) => {
                                            const item = compatibleDatasetById.get(itemId);
                                            if (!item) return null;

                                            const frame = viewerFrames[itemId];
                                            const selectedIndex = selectedDatasetIds.indexOf(itemId);
                                            const isSelectedPanel = selectedIndex >= 0;
                                            const isThirdPanel =
                                                !focusedDatasetId && panelCount === 3 && selectedIndex === 2;
                                            const isFocused = focusedDatasetId === itemId;
                                            const isHiddenByFocus = isSelectedPanel && !!focusedDatasetId && !isFocused;
                                            const isHiddenDeselected = !isSelectedPanel;

                                            return (
                                                <Box
                                                    key={itemId}
                                                    sx={{
                                                        order: isSelectedPanel
                                                            ? selectedIndex
                                                            : renderedDatasetIds.length + 1,
                                                        border: 1,
                                                        borderColor: 'divider',
                                                        borderRadius: 1,
                                                        position: 'relative',
                                                        overflow: 'hidden',
                                                        bgcolor: 'background.default',
                                                        minHeight: 0,
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        ...(isThirdPanel ? { gridColumn: '1 / span 2' } : {}),
                                                        ...(isFocused
                                                            ? {
                                                                  gridColumn: '1 / -1',
                                                                  gridRow: '1 / -1',
                                                                  zIndex: 2,
                                                              }
                                                            : {}),
                                                        ...(isHiddenByFocus
                                                            ? {
                                                                  display: 'none',
                                                              }
                                                            : {}),
                                                        ...(isHiddenDeselected
                                                            ? {
                                                                  display: 'none',
                                                              }
                                                            : {}),
                                                    }}
                                                >
                                                    {!isPresentationMode ? (
                                                        <Box
                                                            sx={{
                                                                px: isDenseCompareView ? 0.75 : 1,
                                                                py: isDenseCompareView ? 0.25 : 0.5,
                                                                borderBottom: 1,
                                                                borderColor: 'divider',
                                                                bgcolor: 'background.paper',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                gap: 1,
                                                            }}
                                                        >
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5,
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                {comparisonCodesByDatasetId[itemId] ? (
                                                                    <Tooltip
                                                                        title={`Dataset code ${comparisonCodesByDatasetId[itemId].index}`}
                                                                    >
                                                                        <Box
                                                                            component="span"
                                                                            sx={{
                                                                                minWidth: 18,
                                                                                height: 18,
                                                                                px: 0.25,
                                                                                borderRadius: 999,
                                                                                bgcolor:
                                                                                    comparisonCodesByDatasetId[itemId]
                                                                                        .color,
                                                                                color: '#fff',
                                                                                fontSize: '0.68rem',
                                                                                fontWeight: 700,
                                                                                display: 'inline-flex',
                                                                                alignItems: 'center',
                                                                                justifyContent: 'center',
                                                                                flexShrink: 0,
                                                                            }}
                                                                            aria-hidden
                                                                        >
                                                                            {comparisonCodesByDatasetId[itemId].index}
                                                                        </Box>
                                                                    </Tooltip>
                                                                ) : null}
                                                                <Typography
                                                                    variant="caption"
                                                                    noWrap
                                                                    sx={{ minWidth: 0 }}
                                                                >
                                                                    {getDatasetHeaderLabel(item)}
                                                                </Typography>
                                                            </Box>
                                                            {isSelectedPanel &&
                                                                panelCount > 1 &&
                                                                (isDenseCompareView ? (
                                                                    <Tooltip
                                                                        title={
                                                                            isFocused
                                                                                ? 'Return to grid view'
                                                                                : `Focus ${getDatasetHeaderLabel(item)} panel`
                                                                        }
                                                                    >
                                                                        <IconButton
                                                                            ref={(buttonElement) => {
                                                                                panelFocusToggleRefs.current[itemId] =
                                                                                    buttonElement;
                                                                            }}
                                                                            size="small"
                                                                            aria-label={
                                                                                isFocused
                                                                                    ? `Exit focus mode for ${getDatasetHeaderLabel(item)}`
                                                                                    : `Focus ${getDatasetHeaderLabel(item)} panel`
                                                                            }
                                                                            onClick={() => {
                                                                                setFocusedDatasetId((current) => {
                                                                                    if (current === itemId) {
                                                                                        pendingFocusRestoreDatasetIdRef.current =
                                                                                            itemId;
                                                                                        return null;
                                                                                    }
                                                                                    return itemId;
                                                                                });
                                                                            }}
                                                                            sx={{ flexShrink: 0 }}
                                                                        >
                                                                            <OpenInFull fontSize="small" />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                ) : (
                                                                    <Button
                                                                        ref={(buttonElement) => {
                                                                            panelFocusToggleRefs.current[itemId] =
                                                                                buttonElement;
                                                                        }}
                                                                        size="small"
                                                                        variant="text"
                                                                        startIcon={<OpenInFull fontSize="small" />}
                                                                        aria-label={
                                                                            isFocused
                                                                                ? `Exit focus mode for ${getDatasetHeaderLabel(item)}`
                                                                                : `Focus ${getDatasetHeaderLabel(item)} panel`
                                                                        }
                                                                        onClick={() => {
                                                                            setFocusedDatasetId((current) => {
                                                                                if (current === itemId) {
                                                                                    pendingFocusRestoreDatasetIdRef.current =
                                                                                        itemId;
                                                                                    return null;
                                                                                }
                                                                                return itemId;
                                                                            });
                                                                        }}
                                                                        sx={{
                                                                            minWidth: 'auto',
                                                                            fontSize: '0.7rem',
                                                                            px: 0.75,
                                                                            py: 0,
                                                                            flexShrink: 0,
                                                                        }}
                                                                    >
                                                                        {isFocused ? 'Grid view' : 'Focus'}
                                                                    </Button>
                                                                ))}
                                                            {frame?.omeZarr ? (
                                                                <Button
                                                                    size="small"
                                                                    variant="text"
                                                                    startIcon={<SlidersHorizontal size={14} />}
                                                                    onClick={(event) => {
                                                                        setDisplayMenuDatasetId(itemId);
                                                                        setDisplayMenuAnchor(event.currentTarget);
                                                                    }}
                                                                    sx={{
                                                                        ml: 'auto',
                                                                        minWidth: 'auto',
                                                                        fontSize: '0.7rem',
                                                                    }}
                                                                >
                                                                    Display
                                                                </Button>
                                                            ) : null}
                                                        </Box>
                                                    ) : null}
                                                    <Box sx={{ flexGrow: 1, minHeight: 0, position: 'relative' }}>
                                                        {frame?.loading ? (
                                                            <Box
                                                                sx={{
                                                                    position: 'absolute',
                                                                    inset: 0,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    bgcolor: 'rgba(255,255,255,0.6)',
                                                                    zIndex: 1,
                                                                }}
                                                            >
                                                                <CircularProgress size={24} />
                                                            </Box>
                                                        ) : null}
                                                        {frame?.error ? (
                                                            <Box sx={{ p: 1 }}>
                                                                <Alert severity="error">{frame.error}</Alert>
                                                            </Box>
                                                        ) : null}
                                                        {frame?.directJson ? (
                                                            <JsonDatatypeViewer
                                                                key={`${itemId}-${frame.reloadToken || 0}`}
                                                                files={frame.directJson}
                                                            />
                                                        ) : frame?.directAws ? (
                                                            <AwsBatchOutputViewer
                                                                key={`${itemId}-${frame.reloadToken || 0}`}
                                                                source={frame.directAws}
                                                            />
                                                        ) : frame?.directNiiVue ? (
                                                            <NiiVueViewer
                                                                fileUrl={frame.directNiiVue.fileUrl}
                                                                fileName={frame.directNiiVue.fileName}
                                                                isMask={frame.directNiiVue.isMask}
                                                                isCsd={frame.directNiiVue.isCsd}
                                                                isOmeZarr={frame.directNiiVue.isOmeZarr}
                                                                meshSources={frame.directNiiVue.meshSources}
                                                                meshCollectionLabel={
                                                                    frame.directNiiVue.meshCollectionLabel
                                                                }
                                                            />
                                                        ) : frame?.directTiff ? (
                                                            <TiffImageViewer
                                                                fileUrl={frame.directTiff.fileUrl}
                                                                fileName={frame.directTiff.fileName}
                                                                fileSize={frame.directTiff.fileSize}
                                                            />
                                                        ) : frame?.path ? (
                                                            <iframe
                                                                key={`${itemId}-${frame.reloadToken || 0}`}
                                                                title={`${viewerModal.title || 'Dataset Viewer'} - ${itemId}`}
                                                                src={frame.path}
                                                                style={{
                                                                    width: '100%',
                                                                    height: '100%',
                                                                    border: 'none',
                                                                }}
                                                                allow="clipboard-read; clipboard-write; fullscreen"
                                                                onLoad={() =>
                                                                    setViewerFrameState(itemId, { loading: false })
                                                                }
                                                                onError={() =>
                                                                    setViewerFrameState(itemId, {
                                                                        loading: false,
                                                                        error: formatViewerFrameError(
                                                                            selectedOption?.name ??
                                                                                selectedOption?.ui ??
                                                                                'viewer'
                                                                        ),
                                                                    })
                                                                }
                                                            />
                                                        ) : null}
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                ) : directJson ? (
                                    <JsonDatatypeViewer files={directJson} />
                                ) : directTaskNiiVue ? (
                                    <NiiVueViewer {...directTaskNiiVue} />
                                ) : directAws ? (
                                    <AwsBatchOutputViewer
                                        key={`${directAws.taskId}:${directAws.subdir}:${directAws.mode}`}
                                        source={directAws}
                                    />
                                ) : viewerModal.path ? (
                                    <iframe
                                        title={viewerModal.title || 'Dataset Viewer'}
                                        src={viewerModal.path}
                                        style={{ width: '100%', height: '100%', border: 'none' }}
                                        allow="clipboard-read; clipboard-write; fullscreen"
                                        onLoad={() => {
                                            setViewerIsLoading(false);
                                            setViewerError(null);
                                        }}
                                        onError={() => {
                                            setViewerIsLoading(false);
                                            setViewerError(
                                                formatViewerFrameError(
                                                    selectedOption?.name ?? selectedOption?.ui ?? 'viewer'
                                                )
                                            );
                                        }}
                                    />
                                ) : null}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Modal>
            <Menu
                open={Boolean(displayMenuAnchor)}
                anchorEl={displayMenuAnchor}
                onClose={() => setDisplayMenuAnchor(null)}
                slotProps={{ paper: { sx: { width: 260, maxHeight: 420 } } }}
            >
                <Typography variant="overline" color="text.secondary" sx={{ px: 2 }}>
                    View
                </Typography>
                <MenuItem
                    selected={displayMenuFrame?.omeZarr?.display.mode === 'single'}
                    onClick={() => updateOmeZarrDisplay({ mode: 'single' })}
                >
                    Single channel
                </MenuItem>
                <MenuItem
                    disabled={(displayMenuFrame?.omeZarr?.metadata.channelCount || 0) < 2}
                    selected={displayMenuFrame?.omeZarr?.display.mode === 'composite'}
                    onClick={() => updateOmeZarrDisplay({ mode: 'composite' })}
                >
                    Composite
                </MenuItem>
                {displayMenuFrame?.omeZarr?.display.mode === 'single' ? (
                    <>
                        <Typography variant="overline" color="text.secondary" sx={{ px: 2, pt: 1, display: 'block' }}>
                            Channel
                        </Typography>
                        {displayMenuFrame.omeZarr.metadata.channels.map((channel) => (
                            <MenuItem
                                key={channel.index}
                                selected={displayMenuFrame.omeZarr?.display.channelIndex === channel.index}
                                onClick={() => updateOmeZarrDisplay({ channelIndex: channel.index })}
                            >
                                {channel.label}
                            </MenuItem>
                        ))}
                    </>
                ) : null}
                {displayMenuFrame?.omeZarr?.metadata.channels.some((channel) => !!channel.window) ? (
                    <MenuItem
                        selected={displayMenuFrame.omeZarr.display.useRecommendedContrast}
                        onClick={() =>
                            updateOmeZarrDisplay({
                                useRecommendedContrast: !displayMenuFrame.omeZarr?.display.useRecommendedContrast,
                            })
                        }
                    >
                        Use recommended contrast
                    </MenuItem>
                ) : null}
                <MenuItem onClick={resetOmeZarrContrast}>Reset contrast</MenuItem>
            </Menu>
            <Menu
                open={isOpen}
                onClose={closeVisualizerMenu}
                anchorEl={resolvedMenuAnchorEl}
                anchorOrigin={
                    hideTrigger ? { vertical: 'top', horizontal: 'left' } : { horizontal: 'right', vertical: 'bottom' }
                }
                transformOrigin={
                    hideTrigger ? { vertical: 'top', horizontal: 'right' } : { horizontal: 'right', vertical: 'top' }
                }
                sx={{ maxHeight: '450px' }}
            >
                {isLoading ? (
                    <MenuItem disabled>
                        <CircularProgress size={16} sx={{ mr: 1 }} />
                        Loading visualizers
                    </MenuItem>
                ) : visualizerOptions.length === 0 ? (
                    <MenuItem disabled>No visualizers</MenuItem>
                ) : (
                    visualizerOptions.map((option) => (
                        <MenuItem
                            key={option.ui}
                            onClick={() => {
                                handleSelectVisualizer(option).catch((error: unknown) =>
                                    handleVisualizerOpenError(error, option)
                                );
                            }}
                            sx={{ whiteSpace: 'wrap', width: '300px', padding: '0.8rem 0.6rem' }}
                        >
                            {option.avatar ? (
                                <img style={{ width: '70px', marginRight: '1rem' }} src={option.avatar} />
                            ) : option.ui === 'tiff' ? (
                                <Box
                                    aria-hidden="true"
                                    sx={{
                                        width: 70,
                                        mr: '1rem',
                                        flexShrink: 0,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: 0.25,
                                        color: 'primary.main',
                                    }}
                                >
                                    <ImageIcon size={32} strokeWidth={1.75} />
                                    <Typography
                                        component="span"
                                        sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1 }}
                                    >
                                        TIFF
                                    </Typography>
                                </Box>
                            ) : (
                                <Box sx={{ width: '70px', mr: '1rem', flexShrink: 0 }} />
                            )}
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}
                                >
                                    {option.docker ? (
                                        <Server style={{ marginRight: '6px' }} size={16} />
                                    ) : (
                                        <Monitor style={{ marginRight: '6px' }} size={16} />
                                    )}
                                    {option.name}
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: '12px' }} color="gray">
                                    {option.desc}
                                </Typography>
                            </Box>
                        </MenuItem>
                    ))
                )}
            </Menu>
            {!hideTrigger && (
                <Button
                    {...buttonProps}
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    loading={
                        findTaskByParamsIsPending ||
                        getTaskFilesIsPending ||
                        stageDataIsPending ||
                        createNewInstanceIsPending ||
                        getStagedTaskIsPending ||
                        isLoading
                    }
                    ref={ref}
                >
                    {children}
                </Button>
            )}
        </>
    );
});

export default VisualizeDatatypeButton;
