import useGetAppById from '@/hooks/useGetAppById';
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
    Skeleton,
    Spinner,
    Text,
    TextProps,
} from '@chakra-ui/react';
import { AlertCircle, CheckCircle, Hourglass, PauseCircle, RotateCw, TrashIcon } from 'lucide-react';
import { useMemo } from 'react';

const calculateRemain = (task: ITask, app?: IApp) => {
    const runtimeMean = app?.stats?.runtime_mean || 1;
    const runtimeSTD = app?.stats?.runtime_std || 1;
    const runtime = new Date().getTime() - new Date(task.start_date || '').getTime();
    const newRemain = runtime / (runtimeMean + runtimeSTD / 3);
    const roundedRemain = Math.round(newRemain * 100);
    return roundedRemain < 0 ? 0 : roundedRemain;
};

function TaskStatus({
    task,
    size = 'sm',
    boxProps = {},
    textProps = {},
    showActions = false,
    showDetails = false,
}: {
    task: ITask;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    showDetails?: boolean;
    showActions?: boolean;
    boxProps?: BoxProps;
    textProps?: TextProps;
}) {
    const { data, isLoading, isError } = useGetAppById(task.config?._app as string);
    const { mutate: rerunTask, isPending: rerunTaskIsPending } = useRerunTask();
    const { mutate: stopTask, isPending: stopTaskIsPending } = useStopTask();
    const { mutate: removeTask, isPending: removeTaskIsPending } = useRemoveTask();
    const { status_msg = '', status } = task;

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
        switch (status) {
            case ETaskStatus.OK:
            case ETaskStatus.FINISHED:
                return {
                    alertColor: 'green.400',
                    icon: (
                        <Icon w={iconSize}>
                            <CheckCircle />
                        </Icon>
                    ),
                };
            case ETaskStatus.FAILED:
                return {
                    alertColor: 'red.400',
                    icon: (
                        <Icon w={iconSize}>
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
                        <Icon w={iconSize}>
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
                        <Icon w={iconSize}>
                            <PauseCircle />
                        </Icon>
                    ),
                };
            default:
                return {
                    alertColor: 'warning',
                    icon: (
                        <Icon w={iconSize}>
                            <QuestionIcon />
                        </Icon>
                    ),
                };
        }
    }, [iconSize, status]);

    const handleRerunTask = () => {};

    const handleStopTask = () => {};

    const handleRemoveTask = () => {};

    const showRerunButton = useMemo(() => {
        return (
            task.status === ETaskStatus.FAILED ||
            task.status === ETaskStatus.FINISHED ||
            task.status === ETaskStatus.REMOVED ||
            task.status === ETaskStatus.STOPPED
        );
    }, [task.status]);

    const showStopButton = useMemo(() => {
        return task.status === ETaskStatus.REQUESTED || task.status === ETaskStatus.RUNNING;
    }, [task.status]);

    const showRemoveButton = useMemo(() => {
        return task.status !== ETaskStatus.REMOVED && task.status !== ETaskStatus.REMOVE_REQUESTED;
    }, [task.status]);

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
                    {showDetails && task.status === ETaskStatus.RUNNING && (
                        <Box mt="1">
                            <Progress size={size} value={remain} w="100%" />
                        </Box>
                    )}
                    {showDetails && (
                        <Text mt="1" fontSize={fontSize} {...textProps}>
                            {status_msg.trim()}
                        </Text>
                    )}
                </Box>
            </Box>
            <Box display="flex">
                {showActions && (
                    <>
                        {showRerunButton && (
                            <IconButton
                                mr="1"
                                ml="2"
                                colorScheme="transparent"
                                _hover={{ color: 'gray.300' }}
                                color="white"
                                isRound
                                size="xs"
                                aria-label="rerun"
                                icon={<RotateCw size="20" />}
                            />
                        )}
                        {showStopButton && (
                            <IconButton
                                mr="1"
                                ml="2"
                                colorScheme="transparent"
                                _hover={{ color: 'gray.300' }}
                                color="white"
                                isRound
                                size="xs"
                                aria-label="stop"
                                icon={<RotateCw size="20" />}
                            />
                        )}
                        {showRemoveButton && (
                            <IconButton
                                colorScheme="transparent"
                                _hover={{ color: 'gray.300' }}
                                color="white"
                                isRound
                                size="xs"
                                aria-label="remove task"
                                icon={<TrashIcon size="20" />}
                            />
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
}

export default TaskStatus;
