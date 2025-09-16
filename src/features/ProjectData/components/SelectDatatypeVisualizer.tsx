import useStageData from '@/features/ProjectProcessingPlayground/hooks/useStageData';
import useCreateInstance from '@/hooks/useCreateInstance';
import useGetStagedTaskByDatasetIdImperative from '@/hooks/useGetStagedTaskByDatasetIdImperative';
import useGetTasksImperative from '@/hooks/useGetTasksImperative';
import useGetTaskFilesByTaskIdImperative from '@/hooks/useGetTaskFilesByTaskIdImperative';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    Typography,
    Menu,
    MenuItem,
    Tooltip,
    Avatar,
    ListItemIcon,
    ListItemText,
    CircularProgress,
} from '@mui/material';
import { ChevronDown, Eye, Monitor, Server } from 'lucide-react';
import { useState } from 'react';

function SelectDatatypeVisualizer({ dataset }: { dataset: IDataset | undefined }) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const visualizerOptions = (dataset?.datatype?.uis || []) as IDatatypeVisualizerOption[];
    const { mutateAsync: getExistingStagedTaskIfExists, isPending: getStagedTaskIsPending } =
        useGetStagedTaskByDatasetIdImperative();
    const { mutateAsync: findTaskByParams, isPending: findTaskByParamsIsPending } = useGetTasksImperative();
    const { mutateAsync: stage, isPending: stageDataIsPending } = useStageData();
    const { mutateAsync: getTaskFiles, isPending: getTaskFilesIsPending } = useGetTaskFilesByTaskIdImperative();
    const { mutateAsync: createNewInstance, isPending: createNewInstanceIsPending } = useCreateInstance();

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        event.preventDefault();
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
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
                (output) => output.dataset_id === dataset._id
            );
            if (!output) throw new Error('no output found');
            task = existingStageTask;
            subdir = output.subdir;
        } else {
            // no previously staged task was found, check if the task that produced the dataset still exists.
            const originalTaskId = dataset?.prov?.task?._id;
            if (!originalTaskId) {
                task = undefined;
            } else {
                const res = await findTaskByParams({
                    find: { _id: originalTaskId, status: ETaskStatus.FINISHED },
                    limit: 1,
                });

                if (res[0]?.config?._outputs) {
                    const output = (res[0].config?._outputs || []).find(
                        (output) => output.id === dataset.prov?.output_id
                    );
                    if (!output) throw new Error('no output found');
                    task = res[0];
                    subdir = dataset.prov?.subdir;
                    files = output.files;
                } else {
                    task = undefined;
                }
            }
        }

        return { subdir, task, files };
    };

    const isTaskAccessible = async (taskId: string) => {
        try {
            await getTaskFiles(taskId);
        } catch (e) {
            return false;
        }
    };

    const stageData = async () => {
        if (!dataset?._id || !dataset.project) throw new Error('No dataset id');
        const newInstanceRes = await createNewInstance({
            description: '',
            name: 'brainlife.download',
            groupId: (dataset.project as IProject).group_id,
        });
        if (!newInstanceRes._id) throw new Error('No instance id');
        const res = await stage({
            instanceId: newInstanceRes._id,
            datasetIds: [dataset._id],
        });
        return res.data.task;
    };

    const openViewerInNewPage = (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: { [key: string]: string | number | boolean } | undefined | null,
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
        window.open(path, `${task._id}.${subdir}.${option.ui}`, 'width=1200,height=800,menubar=no');
    };

    const handleSelectVisualizer = async (option: IDatatypeVisualizerOption) => {
        if (!dataset?._id) throw new Error('No dataset id');
        handleClose();

        const { files, subdir, task } = await searchForExistingStagedTask();

        if (task?._id) {
            const isAccessible = await isTaskAccessible(task._id);
            if (isAccessible) {
                openViewerInNewPage(task, dataset.datatype, subdir, files, option);
            } else {
                const newStageTask = await stageData();
                openViewerInNewPage(newStageTask, dataset.datatype, dataset._id, undefined, option);
            }
        } else {
            const newStageTask = await stageData();
            openViewerInNewPage(newStageTask, dataset.datatype, dataset._id, undefined, option);
        }
    };

    const isLoading =
        getStagedTaskIsPending ||
        findTaskByParamsIsPending ||
        stageDataIsPending ||
        getTaskFilesIsPending ||
        createNewInstanceIsPending;

    return (
        <>
            <Button
                size="small"
                disableElevation
                variant="contained"
                color="primary"
                loading={isLoading}
                endIcon={<ChevronDown size={16} />}
                startIcon={<Eye size={16} />}
                onClick={handleClick}
                disabled={isLoading}
            >
                Visualize
            </Button>
            <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                {visualizerOptions.map((option, index) => (
                    <MenuItem
                        key={index}
                        onClick={() => handleSelectVisualizer(option)}
                        sx={{ maxWidth: '400px', minWidth: '300px' }}
                    >
                        <ListItemIcon>
                            <Avatar
                                src={option.avatar}
                                sx={{ width: 70, height: 50, marginRight: '0.75rem' }}
                                variant="rounded"
                            />
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Box display="flex" alignItems="center">
                                    <Tooltip
                                        title={
                                            option.docker
                                                ? 'This visualizer runs via VNC. It may take some time to start up'
                                                : 'This visualizer runs in the browser'
                                        }
                                        placement="top"
                                    >
                                        <Box display="flex" alignItems="center" mr={1}>
                                            {option.docker ? <Server size={16} /> : <Monitor size={16} />}
                                        </Box>
                                    </Tooltip>
                                    <Typography variant="subtitle2" component="span">
                                        {option.name}
                                    </Typography>
                                </Box>
                            }
                            secondary={
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ whiteSpace: 'normal', fontSize: '12px' }}
                                >
                                    {option.desc || ''}
                                </Typography>
                            }
                        />
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

export default SelectDatatypeVisualizer;
