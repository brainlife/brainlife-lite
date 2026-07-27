import useStageData from '@/hooks/useStageData';
import useCreateInstance from '@/hooks/useCreateInstance';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import useGetStagedTaskByDatasetIdImperative from '@/hooks/useGetStagedTaskByDatasetIdImperative';
import useGetTaskFilesByTaskIdImperative from '@/hooks/useGetTaskFilesByTaskIdImperative';
import useGetTasksImperative from '@/hooks/useGetTasksImperative';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskOutput } from '@/models/Instance.model';
import { Box, Button, ButtonOwnProps, IconButton, Menu, MenuItem, Modal, Typography } from '@mui/material';
import { Monitor, Server } from 'lucide-react';
import { forwardRef, useMemo, useState } from 'react';
import { projectQueries } from '@/hooks/projectQueries';
import { useQuery } from '@tanstack/react-query';
import { getId } from '@/utils/common';
import { Close, OpenInNew } from '@mui/icons-material';

interface ViewerModalState {
    isOpen: boolean;
    path: string;
    title: string;
}

type ViewerFiles = Record<string, unknown> | null | undefined;

const VisualizeDatatypeButton = forwardRef(function VisualizeDatatypeButton(
    {
        dataset, // either dataset OR runConfigs
        runConfigs, // either dataset OR runConfigs
        openInModal = false,
        children,
        ...buttonProps
    }: {
        dataset?: IDataset | undefined;
        runConfigs?: { task?: ITask; output?: ITaskOutput };
        openInModal?: boolean;
    } & ButtonOwnProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const { data: project } = useQuery(projectQueries.detail(getId(dataset?.project))); // preload project data for all child pages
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

    const closeViewerModal = () => {
        setViewerModal({ isOpen: false, path: '', title: '' });
    };

    const searchForExistingStagedTask = async () => {
        if (!dataset?._id) throw new Error('No dataset id');
        let subdir: string | undefined;
        let task: ITask | undefined;
        let files:
            | {
                  [key: string]: string | number | boolean;
              }
            | undefined
            | null;

        const existingStageTask = await getExistingStagedTaskIfExists(dataset._id);

        if (existingStageTask?.config?._outputs) {
            const output = (existingStageTask?.config?._outputs || []).find(
                (output) => output?.dataset_id === dataset._id
            );
            if (!output) throw new Error('no output found');
            task = existingStageTask;
            subdir = output.subdir;
        } else {
            // no previously staged task was found, check if the task that produced the dataset still exists.
            const originalTaskId = dataset?.prov?.task?._id;
            if (!originalTaskId) return { subdir, task, files };

            const res = await findTaskByParams({
                find: { _id: originalTaskId, status: ETaskStatus.FINISHED },
                limit: 1,
            });

            if (!res[0]?.config?._outputs) return { subdir, task, files };

            const output = (res[0].config?._outputs || []).find((output) => output.id === dataset.prov?.output_id);
            if (!output) throw new Error('no output found');

            task = res[0];
            subdir = dataset.prov?.subdir;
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

    const stageData = async () => {
        if (!dataset?._id || !dataset.project) throw new Error('No dataset id');
        const newInstanceRes = await createNewInstance({
            description: '',
            name: 'brainlife.download',
            groupId: project?.group_id,
        });
        if (!newInstanceRes._id) throw new Error('No instance id');
        const res = await stage({
            instanceId: newInstanceRes._id,
            datasetIds: [dataset._id],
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

    /**
     * The central entrypoint for opening the visualizer. Either we are given a dataset (like if the user is viewing the datasets page),
     * or runConfigs (if the user ran an app).
     */
    const handleSelectVisualizer = async (option: IDatatypeVisualizerOption) => {
        setAnchorEl(null);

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
            if (!dataset?._id) throw new Error('No dataset id');

            const { files, subdir, task } = await searchForExistingStagedTask();

            if (task?._id) {
                const isAccessible = await isTaskAccessible(task._id);
                if (isAccessible) {
                    openViewer(task, dataset.datatype, subdir, files, option);
                } else {
                    const newStageTask = await stageData();
                    openViewer(newStageTask, dataset.datatype, dataset._id, undefined, option);
                }
            } else {
                const newStageTask = await stageData();
                openViewer(newStageTask, dataset.datatype, dataset._id, undefined, option);
            }
        }
    };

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
                            <Button
                                size="small"
                                startIcon={<OpenInNew fontSize="small" />}
                                onClick={() => {
                                    if (!viewerModal.path) return;
                                    window.open(viewerModal.path, '_blank', 'noopener,noreferrer');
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
                        {viewerModal.path ? (
                            <iframe
                                title={viewerModal.title || 'Dataset Viewer'}
                                src={viewerModal.path}
                                style={{ width: '100%', height: '100%', border: 'none' }}
                                allow="clipboard-read; clipboard-write; fullscreen"
                            />
                        ) : null}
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
