import useStageData from '@/hooks/useStageData';
import useCreateInstance from '@/hooks/useCreateInstance';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import useGetStagedTaskByDatasetIdImperative from '@/hooks/useGetStagedTaskByDatasetIdImperative';
import useGetTaskFilesByTaskIdImperative from '@/hooks/useGetTaskFilesByTaskIdImperative';
import useGetTasksImperative from '@/hooks/useGetTasksImperative';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskOutput } from '@/models/Instance.model';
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
    Typography,
} from '@mui/material';
import { Monitor, Server } from 'lucide-react';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { projectQueries } from '@/hooks/projectQueries';
import { useQuery } from '@tanstack/react-query';
import { getId } from '@/utils/common';
import { Close, OpenInFull, OpenInNew, ViewSidebar } from '@mui/icons-material';
import DatasetViewerSidebar from './DatasetViewerSidebar';
import {
    areDatasetsViewerCompatible,
    getDatasetId,
    getDatasetLabel,
    getDatasetSubject,
} from './DatasetViewerSidebar.helpers';

interface ViewerModalState {
    isOpen: boolean;
    path: string;
    title: string;
}

type ViewerFiles = Record<string, unknown> | null | undefined;
type DatasetViewerSource = { subdir?: string; task?: ITask; files?: ViewerFiles };
type DatasetViewerFrameState = { path?: string; loading: boolean; error: string | null };

const MAX_COMPARE_DATASETS = 4;

const VisualizeDatatypeButton = forwardRef(function VisualizeDatatypeButton(
    {
        dataset, // either dataset OR runConfigs
        runConfigs, // either dataset OR runConfigs
        availableDatasets,
        openInModal = false,
        children,
        ...buttonProps
    }: {
        dataset?: IDataset | undefined;
        runConfigs?: { task?: ITask; output?: ITaskOutput };
        availableDatasets?: IDataset[];
        openInModal?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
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

    const { data: outputDatatype, isLoading } = useGetDataTypeById(runConfigs?.output?.datatype);

    const visualizerOptions = useMemo(() => {
        if (runConfigs) {
            return (outputDatatype?.uis || []) as IDatatypeVisualizerOption[];
        } else if (dataset) {
            return (dataset?.datatype?.uis || []) as IDatatypeVisualizerOption[];
        } else {
            return [];
        }
    }, [dataset, outputDatatype?.uis, runConfigs]);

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
    const [viewerError, setViewerError] = useState<string | null>(null);
    const [viewerFrames, setViewerFrames] = useState<Record<string, DatasetViewerFrameState>>({});
    const [focusedDatasetId, setFocusedDatasetId] = useState<string | null>(null);
    const [showSidebar, setShowSidebar] = useState(true);

    const rootDatasetId = useMemo(() => (dataset ? getDatasetId(dataset) : null), [dataset]);
    const previousRootDatasetIdRef = useRef<string | null>(rootDatasetId);

    useEffect(() => {
        if (previousRootDatasetIdRef.current === rootDatasetId) return;

        previousRootDatasetIdRef.current = rootDatasetId;
        setSelectedDataset(dataset);
        setSelectedDatasetIds(dataset ? [getDatasetId(dataset)] : []);
        setViewerFrames({});
        setFocusedDatasetId(null);
        setShowSidebar(true);
    }, [dataset, rootDatasetId]);

    useEffect(() => {
        if (!focusedDatasetId) return;
        if (!selectedDatasetIds.includes(focusedDatasetId)) {
            setFocusedDatasetId(null);
        }
    }, [focusedDatasetId, selectedDatasetIds]);

    const datasetPool = useMemo(() => {
        const seeded = [...(availableDatasets || [])];
        if (dataset) seeded.push(dataset);

        const deduped = new Map<string, IDataset>();
        seeded.forEach((item) => {
            const key = getDatasetId(item);
            if (!deduped.has(key)) deduped.set(key, item);
        });

        return [...deduped.values()];
    }, [availableDatasets, dataset]);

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

    const selectedDatasetIdSet = useMemo(() => new Set(selectedDatasetIds), [selectedDatasetIds]);

    const closeViewerModal = () => {
        setViewerModal({ isOpen: false, path: '', title: '' });
        setViewerError(null);
        setViewerIsLoading(false);
        setViewerFrames({});
        setShowSidebar(true);
    };

    const setViewerFrameState = (datasetId: string, next: Partial<DatasetViewerFrameState>) => {
        setViewerFrames((current) => ({
            ...current,
            [datasetId]: {
                path: current[datasetId]?.path,
                loading: current[datasetId]?.loading ?? false,
                error: current[datasetId]?.error ?? null,
                ...next,
            },
        }));
    };

    const searchForExistingStagedTask = async (targetDataset: IDataset): Promise<DatasetViewerSource> => {
        if (!targetDataset?._id) throw new Error('No dataset id');
        let subdir: string | undefined;
        let task: ITask | undefined;
        let files:
            | {
                  [key: string]: string | number | boolean;
              }
            | undefined
            | null;

        const existingStageTask = await getExistingStagedTaskIfExists(targetDataset._id);

        if (existingStageTask?.config?._outputs) {
            const output = (existingStageTask?.config?._outputs || []).find(
                (output) => output?.dataset_id === targetDataset._id
            );
            if (!output) throw new Error('no output found');
            task = existingStageTask;
            subdir = output.subdir;
        } else {
            // no previously staged task was found, check if the task that produced the dataset still exists.
            const originalTaskId = targetDataset?.prov?.task?._id;
            if (!originalTaskId) return { subdir, task, files };

            const res = await findTaskByParams({
                find: { _id: originalTaskId, status: ETaskStatus.FINISHED },
                limit: 1,
            });

            if (!res[0]?.config?._outputs) return { subdir, task, files };

            const output = (res[0].config?._outputs || []).find(
                (output) => output.id === targetDataset.prov?.output_id
            );
            if (!output) throw new Error('no output found');

            task = res[0];
            subdir = targetDataset.prov?.subdir;
            files = output.files;
        }

        return { subdir, task, files };
    };

    const isTaskAccessible = async (taskId: string) => {
        try {
            await getTaskFiles(taskId);
            return true;
        } catch (e) {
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

    const buildViewerPath = (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ) => {
        let path = `https://brainlife.io${option.docker ? '/novnc/' : '/view/'}${task._id}/${option.ui}/${btoa(datatype?.name || '')}`;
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

    const openViewer = (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: ViewerFiles,
        option: IDatatypeVisualizerOption
    ) => {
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

    const resolveViewerPathForDataset = async (targetDataset: IDataset, option: IDatatypeVisualizerOption) => {
        if (!targetDataset._id) throw new Error('No dataset id');

        const { files, subdir, task } = await searchForExistingStagedTask(targetDataset);

        if (task?._id) {
            const isAccessible = await isTaskAccessible(task._id);
            if (isAccessible) {
                return buildViewerPath(task, targetDataset.datatype, subdir, files, option);
            }
        }

        const newStageTask = await stageData(targetDataset);
        return buildViewerPath(newStageTask, targetDataset.datatype, targetDataset._id, undefined, option);
    };

    const openViewerForDataset = async (targetDataset: IDataset, option: IDatatypeVisualizerOption) => {
        const datasetId = getDatasetId(targetDataset);
        setViewerFrameState(datasetId, { loading: true, error: null });

        try {
            const path = await resolveViewerPathForDataset(targetDataset, option);
            setViewerFrameState(datasetId, { path, loading: false, error: null });
            setViewerModal((current) => ({
                ...current,
                isOpen: true,
                title: option.name ?? option.ui ?? 'Viewer',
                path,
            }));
        } catch (error) {
            setViewerFrameState(datasetId, {
                loading: false,
                error: error instanceof Error ? error.message : 'Unable to load selected dataset.',
            });
        }
    };

    /**
     * The central entrypoint for opening the visualizer. Either we are given a dataset (like if the user is viewing the datasets page),
     * or runConfigs (if the user ran an app).
     */
    const handleSelectVisualizer = async (option: IDatatypeVisualizerOption) => {
        setAnchorEl(null);
        setSelectedOption(option);

        if (runConfigs) {
            // data is produced directly from the app, we can open the visualizer directly as data is staged/active
            if (!runConfigs.task?._id || !runConfigs.output?.id)
                throw new Error('Tried to open visualizer with runConfigs but none found');

            openViewer(
                runConfigs.task,
                outputDatatype || undefined,
                runConfigs.output.subdir,
                runConfigs.output.files,
                option
            );
        } else {
            // we are given a dataset, the data might not be staged yet
            if (!selectedDataset?._id) throw new Error('No dataset id');

            const rootDatasetId = getDatasetId(selectedDataset);
            setSelectedDatasetIds([rootDatasetId]);
            setViewerFrames({});
            await openViewerForDataset(selectedDataset, option);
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
        (selectedDatasetIds.length > 0 ? viewerFrames[selectedDatasetIds[0]]?.path : undefined) || viewerModal.path;

    const isOpen = Boolean(anchorEl);

    return (
        <>
            <Modal
                open={viewerModal.isOpen}
                onClose={(_, reason) => {
                    if (reason === 'backdropClick') return;
                    closeViewerModal();
                }}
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
                            {viewerModal.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {selectedDataset ? (
                                <Button
                                    size="small"
                                    variant={showSidebar ? 'outlined' : 'contained'}
                                    startIcon={<ViewSidebar fontSize="small" />}
                                    onClick={() => setShowSidebar((current) => !current)}
                                >
                                    {showSidebar ? 'Hide panel' : 'Show panel'}
                                </Button>
                            ) : null}
                            <Button
                                size="small"
                                startIcon={<OpenInNew fontSize="small" />}
                                onClick={() => {
                                    if (!primaryModalPath) return;
                                    window.open(primaryModalPath, '_blank', 'noopener,noreferrer');
                                }}
                            >
                                Open in new window
                            </Button>
                            <IconButton onClick={closeViewerModal}>
                                <Close />
                            </IconButton>
                        </Box>
                    </Box>
                    <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                        <Box sx={{ display: 'flex', height: '100%', flexDirection: { xs: 'column', md: 'row' } }}>
                            {selectedDataset && showSidebar ? (
                                <DatasetViewerSidebar
                                    datasets={compatibleDatasets}
                                    selectedDatasetIds={selectedDatasetIds}
                                    onToggleDataset={handleToggleDatasetFromSidebar}
                                    activeViewerOption={selectedOption}
                                    maxSelected={MAX_COMPARE_DATASETS}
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
                                {selectedDataset ? (
                                    <Box
                                        sx={{
                                            display: 'grid',
                                            ...panelGridSx,
                                            gap: 1,
                                            p: 1,
                                            height: '100%',
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        {selectedDatasetsForView.map((item, index) => {
                                            const itemId = getDatasetId(item);
                                            const frame = viewerFrames[itemId];
                                            const isThirdPanel = !focusedDatasetId && panelCount === 3 && index === 2;
                                            const isFocused = focusedDatasetId === itemId;
                                            const isHiddenByFocus = !!focusedDatasetId && !isFocused;

                                            return (
                                                <Box
                                                    key={itemId}
                                                    sx={{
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
                                                    }}
                                                >
                                                    <Box
                                                        sx={{
                                                            px: 1,
                                                            py: 0.5,
                                                            borderBottom: 1,
                                                            borderColor: 'divider',
                                                            bgcolor: 'background.paper',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <Typography variant="caption" noWrap sx={{ minWidth: 0 }}>
                                                            {getDatasetLabel(item)}
                                                        </Typography>
                                                        {panelCount > 1 && (
                                                            <Button
                                                                size="small"
                                                                variant="text"
                                                                startIcon={<OpenInFull fontSize="small" />}
                                                                onClick={() => {
                                                                    setFocusedDatasetId((current) =>
                                                                        current === itemId ? null : itemId
                                                                    );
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
                                                        )}
                                                    </Box>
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
                                                        {frame?.path ? (
                                                            <iframe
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
                                                                        error: 'Failed to load dataset viewer.',
                                                                    })
                                                                }
                                                            />
                                                        ) : null}
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Box>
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
                                            setViewerError('Failed to load dataset viewer.');
                                        }}
                                    />
                                ) : null}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Modal>
            <Menu
                open={isOpen}
                onClose={() => setAnchorEl(null)}
                anchorEl={anchorEl}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                sx={{ maxHeight: '450px' }}
            >
                {visualizerOptions.map((option) => (
                    <MenuItem
                        key={option.ui}
                        onClick={() => handleSelectVisualizer(option)}
                        sx={{ whiteSpace: 'wrap', width: '300px', padding: '0.8rem 0.6rem' }}
                    >
                        <img style={{ width: '70px', marginRight: '1rem' }} src={option.avatar} />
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
                ))}
            </Menu>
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
        </>
    );
});

export default VisualizeDatatypeButton;
