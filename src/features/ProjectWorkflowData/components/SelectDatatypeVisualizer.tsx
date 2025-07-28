import useStageData from '@/features/ProjectProcessingPlayground/hooks/useStageData';
import useCreateInstance from '@/hooks/useCreateInstance';
import useGetStagedTaskByDatasetId from '@/hooks/useGetStagedTask';
import useGetTaskByParams from '@/hooks/useGetTaskByParams';
import useGetTaskFilesByTaskIdImperative from '@/hooks/useGetTaskFilesByTaskIdImperative';
import { IDataType, IDatatypeVisualizerOption } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { IProject } from '@/models/Project.model';
import { ChevronDownIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Image, Menu, MenuButton, MenuItem, MenuList, Text, Tooltip } from '@chakra-ui/react';
import { Eye, Monitor, Server } from 'lucide-react';

function SelectDatatypeVisualizer({ dataset }: { dataset: IDataset | undefined }) {
    const visualizerOptions = (dataset?.datatype?.uis || []) as IDatatypeVisualizerOption[];
    const { mutateAsync: getExistingStagedTaskIfExists, isPending: getStagedTaskIsPending } =
        useGetStagedTaskByDatasetId();
    const { mutateAsync: findTaskByParams, isPending: findTaskByParamsIsPending } = useGetTaskByParams();
    const { mutateAsync: stage, isPending: stageDataIsPending } = useStageData();
    const { mutateAsync: getTaskFiles, isPending: getTaskFilesIsPending } = useGetTaskFilesByTaskIdImperative();
    const { mutateAsync: createNewInstance, isPending: createNewInstanceIsPending } = useCreateInstance();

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
                    find: JSON.stringify({ _id: originalTaskId, status: ETaskStatus.FINISHED }),
                    limit: 1,
                });

                if (res.data.tasks[0]?.config?._outputs) {
                    const output = (res.data.tasks[0].config?._outputs || []).find(
                        (output) => output.id === dataset.prov?.output_id
                    );
                    if (!output) throw new Error('no output found');
                    task = res.data.tasks[0];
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
            groupId: (dataset.project as IProject).group_id,
        });
        if (!newInstanceRes.data._id) throw new Error('No instance id');
        const res = await stage({
            instanceId: newInstanceRes.data._id,
            datasetIds: [dataset._id],
        });
        return res.data.task;
    };

    const openViewerInNewPage = (
        task: ITask,
        datatype: IDataType | undefined,
        subdir: string | undefined,
        files: any | undefined,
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

    return (
        <Menu preventOverflow>
            <MenuButton
                size="xs"
                colorScheme="primary"
                as={Button}
                rightIcon={<ChevronDownIcon />}
                leftIcon={<Eye size={16} />}
                isLoading={
                    getStagedTaskIsPending ||
                    findTaskByParamsIsPending ||
                    stageDataIsPending ||
                    getTaskFilesIsPending ||
                    createNewInstanceIsPending
                }
            >
                Visualize
            </MenuButton>
            <MenuList maxH="50vh" overflowY="scroll">
                {visualizerOptions.map((option, index) => (
                    <MenuItem
                        key={index}
                        display="flex"
                        alignItems="center"
                        onClick={() => handleSelectVisualizer(option)}
                        maxW="400px"
                    >
                        <Box marginRight="10px">
                            <Image w="75px" h="50px" src={option.avatar} />
                        </Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box>
                                <Heading size="xs" display="flex">
                                    <Tooltip
                                        placement="top"
                                        label={
                                            option.docker
                                                ? 'This visualizer runs via VNC. It may take some time to start up'
                                                : 'This visualizer runs in the browser'
                                        }
                                    >
                                        {option.docker ? (
                                            <Server style={{ marginRight: '8px' }} size={16} />
                                        ) : (
                                            <Monitor style={{ marginRight: '8px' }} size={16} />
                                        )}
                                    </Tooltip>
                                    {option.name}
                                </Heading>
                                <Text color="muted" fontSize="xs" whiteSpace="wrap">
                                    {option.desc || ''}
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                ))}
            </MenuList>
        </Menu>
    );
}

export default SelectDatatypeVisualizer;
