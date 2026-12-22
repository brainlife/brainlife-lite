import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { JSON_VIEWER_UI, JsonViewerFile } from '@/domains/datatype/jsonViewer';
import useStageData from '@/domains/dataset/useStageData';
import useCreateInstance from '@/domains/instance/useCreateInstance';
import useGetDataTypeById from '@/domains/datatype/useGetDataTypeById';
import useGetStagedTaskByDatasetIdImperative from '@/domains/dataset/useGetStagedTaskByDatasetIdImperative';
import useGetTaskFilesByTaskIdImperative from '@/domains/taskFile/useGetTaskFilesByTaskIdImperative';
import useGetTasksImperative from '@/domains/task/useGetTasksImperative';
import type { IDataType, IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask } from '@/domains/instance/Instance.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { referenceDatasetView } from '@/domains/dataset/referenceDataset';
import { getId } from '@/lib/mongoId';
import { ZARR_VECTORS_UI } from '@/domains/dataset/zarrVectors.utils';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { getDatasetId } from './DatasetViewerSidebar.helpers';
import { MAX_COMPARE_DATASETS } from './datasetViewer.consts';
import {
    awsOutputSource,
    buildBossDBOverlayPath,
    buildCompatibleDatasetById,
    buildComparisonCodes,
    buildDatasetPool,
    buildModalTitle,
    buildPanelGridTemplate,
    buildViewerPath,
    buildVisualizerOptions,
    findCompatibleDatasets,
    formatViewerFrameError,
    listRenderedDatasetIds,
    pickSelectedDatasets,
    VisualizeRunConfigs,
} from './datasetViewer.helpers';
import {
    AwsBatchOutputSource,
    DatasetViewerSourceDeps,
    DirectNiiVueSource,
    resolveViewerForDataset,
    stagedNiiVue,
    taskJsonFiles,
    ViewerFiles,
} from './datasetViewerSources';
import useDatasetViewerFocus from './useDatasetViewerFocus';
import useDatasetViewerFrames from './useDatasetViewerFrames';

interface ViewerModalState {
    isOpen: boolean;
    path: string;
    title: string;
}

export interface UseDatasetViewerParams {
    dataset?: IDataset;
    runConfigs?: VisualizeRunConfigs;
    availableDatasets?: IDataset[];
    openInModal?: boolean;
    menuAnchorEl?: HTMLElement | null;
    onMenuClose?: () => void;
}

export default function useDatasetViewer({
    dataset: rawDataset,
    runConfigs,
    availableDatasets: rawAvailableDatasets,
    openInModal = false,
    menuAnchorEl,
    onMenuClose,
}: UseDatasetViewerParams) {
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
    const sourceDeps: DatasetViewerSourceDeps = {
        queryClient,
        projectGroupId: project?.group_id,
        findTaskByParams,
        getExistingStagedTaskIfExists,
        getTaskFiles,
        createNewInstance,
        stage,
    };

    // Project data table rows carry the datatype as an id; load it (with its viewers) like a run output's.
    const datasetDatatypeId = typeof dataset?.datatype === 'string' ? dataset.datatype : undefined;
    const { data: outputDatatype, isLoading } = useGetDataTypeById(runConfigs?.output?.datatype ?? datasetDatatypeId);

    const visualizerOptions = useMemo(
        () => buildVisualizerOptions({ dataset, datasetDatatypeId, outputDatatype, runConfigs }),
        [dataset, datasetDatatypeId, outputDatatype, runConfigs]
    );

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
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
    const [viewerDatasetCache, setViewerDatasetCache] = useState<Record<string, IDataset>>({});
    const [prevCompatibleDatasets, setPrevCompatibleDatasets] = useState<IDataset[]>([]);
    const [showSidebar, setShowSidebar] = useState(true);
    const [isPresentationMode, setIsPresentationMode] = useState(false);
    const viewerName = selectedOption?.name ?? selectedOption?.ui ?? 'viewer';
    const frames = useDatasetViewerFrames(viewerName);
    const { viewerFrames, setViewerFrames, setViewerFrameState, ...frameHandlers } = frames;
    const {
        focusedDatasetId,
        setFocusedDatasetId,
        pendingFocusRestoreDatasetIdRef,
        handlePanelFocusToggle,
        handlePanelFocusToggleRef,
    } = useDatasetViewerFocus(selectedDatasetIds);

    const rootDatasetId = useMemo(() => (dataset ? getDatasetId(dataset) : null), [dataset]);
    const [prevRootDatasetId, setPrevRootDatasetId] = useState(rootDatasetId);
    if (prevRootDatasetId !== rootDatasetId) {
        setPrevRootDatasetId(rootDatasetId);
        setSelectedDataset(dataset);
        setSelectedDatasetIds(dataset ? [getDatasetId(dataset)] : []);
        setViewerFrames({});
        setViewerDatasetCache({});
        setPrevCompatibleDatasets([]);
        setFocusedDatasetId(null);
        setShowSidebar(true);
        setIsPresentationMode(false);
    }

    const comparisonDatatypeId = getId(dataset?.datatype);
    const { data: projectCompatibleDatasets = [] } = useQuery({
        ...datasetQueries.project.viewerCompatible(datasetProjectId, comparisonDatatypeId),
        enabled: !!selectedOption && !!datasetProjectId && !!comparisonDatatypeId,
    });

    const datasetPool = useMemo(
        () => buildDatasetPool(projectCompatibleDatasets, availableDatasets, dataset),
        [availableDatasets, dataset, projectCompatibleDatasets]
    );
    const compatibleDatasets = useMemo(
        () => findCompatibleDatasets(datasetPool, selectedDataset),
        [datasetPool, selectedDataset]
    );
    const selectedDatasetsForView = useMemo(
        () => pickSelectedDatasets(selectedDatasetIds, compatibleDatasets),
        [compatibleDatasets, selectedDatasetIds]
    );
    const bossDBOverlayPath = useMemo(() => buildBossDBOverlayPath(selectedDatasetsForView), [selectedDatasetsForView]);
    const comparisonCodesByDatasetId = useMemo(() => buildComparisonCodes(compatibleDatasets), [compatibleDatasets]);

    const selectedDatasetIdSet = useMemo(() => new Set(selectedDatasetIds), [selectedDatasetIds]);
    // Compared by item, because the list is rebuilt with a new identity on most renders.
    const compatibleDatasetsChanged =
        prevCompatibleDatasets.length !== compatibleDatasets.length ||
        compatibleDatasets.some((item, index) => item !== prevCompatibleDatasets[index]);
    if (compatibleDatasetsChanged) {
        setPrevCompatibleDatasets(compatibleDatasets);
        if (compatibleDatasets.length > 0) {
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
        }
    }

    const compatibleDatasetById = useMemo(
        () => buildCompatibleDatasetById(viewerDatasetCache, compatibleDatasets),
        [compatibleDatasets, viewerDatasetCache]
    );
    const renderedDatasetIds = useMemo(
        () => listRenderedDatasetIds(viewerDatasetCache, viewerFrames, selectedDatasetIds),
        [selectedDatasetIds, viewerDatasetCache, viewerFrames]
    );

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
        setPrevCompatibleDatasets([]);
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

    const openViewerForDataset = async (targetDataset: IDataset, option: IDatatypeVisualizerOption) => {
        const datasetId = getDatasetId(targetDataset);
        const request = viewerRequest.current;
        setViewerFrameState(datasetId, { loading: true, error: null });

        try {
            const viewer = await resolveViewerForDataset(sourceDeps, targetDataset, option);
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
            setPrevCompatibleDatasets([]);
            setFocusedDatasetId(null);
            setShowSidebar(true);
            setIsPresentationMode(false);
            // Show loading and resolution errors inside the modal immediately.
            // Waiting for staging first made failed requests appear to do nothing.
            setViewerModal({ isOpen: true, path: '', title: option.name ?? option.ui ?? 'Viewer' });
            await openViewerForDataset(dataset, option);
        }
    };

    const handleVisualizerOptionClick = (option: IDatatypeVisualizerOption) => {
        handleSelectVisualizer(option).catch((error: unknown) => handleVisualizerOpenError(error, option));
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

    const [prevPanelCount, setPrevPanelCount] = useState<number | null>(null);
    if (prevPanelCount !== panelCount) {
        setPrevPanelCount(panelCount);
        if (panelCount >= 4) setIsPresentationMode(true);
        else if (panelCount < 3) setIsPresentationMode(false);
    }

    const hasLoadingFrames = useMemo(
        () => selectedDatasetIds.some((datasetId) => Boolean(viewerFrames[datasetId]?.loading)),
        [selectedDatasetIds, viewerFrames]
    );

    const modalTitleText = useMemo(
        () =>
            buildModalTitle({
                title: viewerModal.title,
                selectedDataset,
                bossDBOverlayPath,
                panelCount,
                selectedDatasetsForView,
            }),
        [bossDBOverlayPath, panelCount, selectedDataset, selectedDatasetsForView, viewerModal.title]
    );
    const panelGridTemplate = useMemo(
        () => buildPanelGridTemplate(focusedDatasetId, panelCount),
        [focusedDatasetId, panelCount]
    );

    const primaryModalPath =
        bossDBOverlayPath ||
        (selectedDatasetIds.length > 0 ? viewerFrames[selectedDatasetIds[0]]?.path : undefined) ||
        viewerModal.path;

    const resolvedMenuAnchorEl = menuAnchorEl !== undefined ? menuAnchorEl : anchorEl;

    const handleOpenInNewWindow = () => {
        if (!primaryModalPath) return;
        window.open(primaryModalPath, '_blank', 'noopener,noreferrer');
    };

    const handleModalFrameLoad = () => {
        setViewerIsLoading(false);
        setViewerError(null);
    };
    const handleModalFrameError = () => {
        setViewerIsLoading(false);
        setViewerError(formatViewerFrameError(viewerName));
    };

    return {
        ...frameHandlers,
        visualizerOptions,
        visualizersAreLoading: isLoading,
        isBusy:
            findTaskByParamsIsPending ||
            getTaskFilesIsPending ||
            stageDataIsPending ||
            createNewInstanceIsPending ||
            getStagedTaskIsPending ||
            isLoading,
        visualizerMenuAnchorEl: resolvedMenuAnchorEl,
        handleVisualizeButtonClick: setAnchorEl,
        closeVisualizerMenu,
        handleVisualizerOptionClick,
        viewerModal,
        modalTitleText,
        viewerIsLoading,
        viewerError,
        directJson,
        directTaskNiiVue,
        directAws,
        selectedDataset,
        selectedOption,
        selectedDatasetIds,
        compatibleDatasets,
        compatibleDatasetById,
        comparisonCodesByDatasetId,
        renderedDatasetIds,
        bossDBOverlayPath,
        primaryModalPath,
        viewerFrames,
        hasLoadingFrames,
        panelCount,
        isDenseCompareView,
        panelGridTemplate,
        focusedDatasetId,
        showSidebar,
        isPresentationMode,
        closeViewerModal,
        handleViewerModalClose,
        handleSidebarToggle: () => setShowSidebar((current) => !current),
        handlePresentationModeToggle: () => setIsPresentationMode((current) => !current),
        handleOpenInNewWindow,
        handleToggleDatasetFromSidebar,
        handlePanelFocusToggle,
        handlePanelFocusToggleRef,
        handleModalFrameLoad,
        handleModalFrameError,
    };
}

export type DatasetViewer = ReturnType<typeof useDatasetViewer>;
