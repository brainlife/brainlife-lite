import { ETaskStatus, ITask } from '@/models/Instance.model';
import { QuestionIcon } from '@chakra-ui/icons';
import { Box, BoxProps, Heading, Icon, IconButton, Spinner, Text, TextProps } from '@chakra-ui/react';
import { AlertCircle, CheckCircle, Hourglass, PauseCircle, RotateCw, TrashIcon } from 'lucide-react';
import { useMemo } from 'react';

function TaskStatus({
    task,
    size = 'sm',
    boxProps = {},
    textProps = {},
    showActions = false,
}: {
    task: ITask;
    size?: 'xxs' | 'sm' | 'md' | 'lg';
    showActions?: boolean;
    boxProps?: BoxProps;
    textProps?: TextProps;
}) {
    const { status_msg = '', status } = task;

    const { fontSize, iconSize, padding } = useMemo(() => {
        switch (size) {
            case 'xxs':
                return { fontSize: '4px', iconSize: '10px', padding: '4px' };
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
            <Box display="flex" alignItems="center">
                <Box mr="8px">{icon}</Box>
                <Box display="flex" flexDirection="column">
                    <Heading textTransform="uppercase" fontSize={fontSize}>
                        {status || ''}
                    </Heading>
                    <Text fontSize={fontSize} {...textProps}>
                        {status_msg.trim()}
                    </Text>
                </Box>
            </Box>
            <Box display="flex">
                {showActions && (
                    <>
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
                        <IconButton
                            colorScheme="transparent"
                            _hover={{ color: 'gray.300' }}
                            color="white"
                            isRound
                            size="xs"
                            aria-label="rerun"
                            icon={<TrashIcon size="20" />}
                        />
                    </>
                )}
            </Box>
        </Box>
    );
}

export default TaskStatus;
