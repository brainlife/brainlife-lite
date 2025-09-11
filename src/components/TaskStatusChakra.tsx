import { appQueries } from '@/hooks/appQueries';
import useRemoveTask from '@/hooks/useRemoveTask';
import useRerunTask from '@/hooks/useRerunTask';
import useStopTask from '@/hooks/useStopTask';
import { IApp } from '@/models/App.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { QuestionIcon } from '@chakra-ui/icons';
import {
    Box,
    BoxProps,
    Heading,
    Icon,
    IconButton,
    Progress,
    Spinner,
    Text,
    TextProps,
    Tooltip,
    useToast,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle, Hourglass, PauseCircle, PauseOctagon, RotateCw, TrashIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useReactFlow } from 'reactflow';
import { IFlowchartTask } from './Flowchart/Flowchart.types';
import { useCreateGraphFromState, useRemoveStoreTaskByTaskId } from './Flowchart/store/Flowchart.store.actions';

export const calculateRemain = (task?: ITask, app?: IApp) => {
    const runtimeMean = app?.stats?.runtime_mean || 1;
    const runtimeSTD = app?.stats?.runtime_std || 1;
    const runtime = new Date().getTime() - new Date(task?.start_date || '').getTime();
    const newRemain = runtime / (runtimeMean + runtimeSTD / 3);
    const roundedRemain = Math.round(newRemain * 100);
    return roundedRemain < 0 ? 0 : roundedRemain;
};

export const getTaskStatusColorsAndIcon = (status: ETaskStatus, iconSize: string) => {
    switch (status) {
        case ETaskStatus.OK:
        case ETaskStatus.FINISHED:
            return {
                alertColor: 'green.400',
                icon: (
                    <Icon w={iconSize} h={iconSize}>
                        <CheckCircle />
                    </Icon>
                ),
            };
        case ETaskStatus.FAILED:
            return {
                alertColor: 'red.400',
                icon: (
                    <Icon w={iconSize} h={iconSize}>
                        <AlertCircle />
                    </Icon>
                ),
            };
        case ETaskStatus.RUNNING:
        case ETaskStatus.RUNNING_SYNC:
            return {
                alertColor: 'primary',
                icon: <Spinner w={iconSize} h={iconSize} color="white" />,
            };
        case ETaskStatus.WAITING:
        case ETaskStatus.REQUESTED:
            return {
                alertColor: 'blue.300',
                icon: (
                    <Icon w={iconSize} h={iconSize}>
                        <Hourglass />
                    </Icon>
                ),
            };
        case ETaskStatus.REMOVED:
        case ETaskStatus.STOPPED:
        case ETaskStatus.STOP_REQUESTED:
        case ETaskStatus.EMPTY:
            return {
                alertColor: 'gray',
                icon: (
                    <Icon w={iconSize} h={iconSize}>
                        <PauseCircle />
                    </Icon>
                ),
            };
        default:
            return {
                alertColor: 'warning',
                icon: (
                    <Icon w={iconSize} h={iconSize}>
                        <QuestionIcon />
                    </Icon>
                ),
            };
    }
};

function TaskStatusChakra({
    task,
    size = 'sm',
    boxProps = {},
    textProps = {},
    showActions = false,
    showDetails = false,
}: {
    task: ITask | IFlowchartTask | undefined;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    showDetails?: boolean;
    showActions?: boolean;
    boxProps?: BoxProps;
    textProps?: TextProps;
}) {
    const { data, isLoading, isError } = useQuery(appQueries.detail(task?.config?._app));
    const removeStoreTaskByTaskId = useRemoveStoreTaskByTaskId();
    const recreateGraph = useCreateGraphFromState();
    const { fitView } = useReactFlow();
    const toast = useToast();
    const { mutate: rerunTask } = useRerunTask();
    const { mutate: stopTask } = useStopTask();
    const { mutate: removeTask } = useRemoveTask();
    const statusMsg = task?.status_msg || '';
    const status = task?.status || ETaskStatus.UNKNOWN;

    const { fontSize, iconSize, padding } = useMemo(() => {
        switch (size) {
            case 'xs':
                return { fontSize: '6px', iconSize: '10px', padding: '4px' };
            case 'sm':
                return { fontSize: 'xs', iconSize: '14px', padding: 'xs' };
            case 'md':
                return { fontSize: 'sm', iconSize: '16px', padding: 'sm' };
            case 'lg':
                return { fontSize: 'md', iconSize: '20px', padding: 'md' };
        }
    }, [size]);

    const { alertColor, icon } = useMemo(() => {
        return getTaskStatusColorsAndIcon(status || ETaskStatus.EMPTY, iconSize);
    }, [iconSize, status]);

    const handleRerunTask = () => {
        if (!task?._id) return;
        rerunTask(task._id, {
            onSuccess: () => {
                toast({
                    title: 'Rerun task',
                    description: 'Requested task rerun',
                    status: 'success',
                    isClosable: true,
                    position: 'top-right',
                });
            },
            onError: () => {
                toast({
                    title: 'There was an error',
                    status: 'error',
                    isClosable: true,
                    position: 'top-right',
                });
            },
        });
    };

    const handleStopTask = () => {
        if (!task?._id) return;
        stopTask(task._id, {
            onSuccess: () => {
                toast({
                    title: 'Stop task',
                    description: 'Requested task stop',
                    status: 'success',
                    isClosable: true,
                    position: 'top-right',
                });
            },
            onError: () => {
                toast({
                    title: 'There was an error',
                    status: 'error',
                    isClosable: true,
                    position: 'top-right',
                });
            },
        });
    };

    const handleRemoveTask = () => {
        if (!task?._id) return;
        removeTask(
            {
                taskId: task._id,
                instanceId: task.instance_id,
                groupId: task._group_id,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Remove task',
                        description: 'Requested task remove',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                    removeStoreTaskByTaskId(task._id as string);
                    recreateGraph();
                    fitView();
                },
                onError: () => {
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
            }
        );
    };

    const showRerunButton = useMemo(() => {
        return (
            task?.status === ETaskStatus.FAILED ||
            task?.status === ETaskStatus.FINISHED ||
            task?.status === ETaskStatus.REMOVED ||
            task?.status === ETaskStatus.STOPPED
        );
    }, [task?.status]);

    const showStopButton = useMemo(() => {
        return task?.status === ETaskStatus.REQUESTED || task?.status === ETaskStatus.RUNNING;
    }, [task?.status]);

    const showRemoveButton = useMemo(() => {
        return task?.status !== ETaskStatus.REMOVED && task?.status !== ETaskStatus.REMOVE_REQUESTED;
    }, [task?.status]);

    if (data === null || isError) {
        return (
            <Text color="error" fontSize="xs">
                There was an error
            </Text>
        );
    }

    // as we received updates via websockets, that will force a rerender which will repaint the screen with an updated status
    const remain = calculateRemain(task, data);

    if (isLoading) {
        return (
            <Box h="20px" textAlign="center">
                <Spinner w={iconSize} h={iconSize} />
            </Box>
        );
    }

    return (
        <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            bgColor={alertColor}
            color="white"
            borderRadius="md"
            padding={padding}
            {...boxProps}
        >
            <Box display="flex" alignItems="center" w="100%">
                <Box mr="8px">{icon}</Box>
                <Box display="flex" flexDirection="column" w="100%">
                    <Heading textTransform="uppercase" fontSize={fontSize}>
                        {status || ''}
                    </Heading>
                    {showDetails && task?.status === ETaskStatus.RUNNING && (
                        <Box mt="1">
                            <Progress size={size} value={remain} w="100%" />
                        </Box>
                    )}
                    {showDetails && (
                        <Text mt="1" fontSize={fontSize} {...textProps}>
                            {statusMsg.trim()}
                        </Text>
                    )}
                </Box>
            </Box>
            <Box display="flex">
                {showActions && (
                    <>
                        {showRerunButton && (
                            <Tooltip label="Rerun this task">
                                <IconButton
                                    mr="1"
                                    ml="2"
                                    _hover={{ bgColor: 'gray.500' }}
                                    isRound
                                    bgColor="gray.700"
                                    size="sm"
                                    aria-label="rerun"
                                    onClick={handleRerunTask}
                                    icon={<RotateCw size="20" color="white" />}
                                />
                            </Tooltip>
                        )}
                        {showStopButton && (
                            <Tooltip label="Stop this task">
                                <IconButton
                                    mr="1"
                                    ml="2"
                                    _hover={{ bgColor: 'gray.500' }}
                                    isRound
                                    bgColor="gray.700"
                                    size="sm"
                                    aria-label="stop"
                                    onClick={handleStopTask}
                                    icon={<PauseOctagon size="20" color="white" />}
                                />
                            </Tooltip>
                        )}
                        {showRemoveButton && (
                            <Tooltip label="Remove this task">
                                <IconButton
                                    _hover={{ bgColor: 'gray.500' }}
                                    isRound
                                    bgColor="gray.700"
                                    size="sm"
                                    aria-label="remove task"
                                    onClick={handleRemoveTask}
                                    icon={<TrashIcon size="20" color="white" />}
                                />
                            </Tooltip>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
}

export default TaskStatusChakra;
