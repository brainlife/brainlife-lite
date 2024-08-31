import { ETaskStatus, ITask } from '@/models/Instance.model';
import { QuestionIcon } from '@chakra-ui/icons';
import { Alert, Box, Heading, Spinner, Text } from '@chakra-ui/react';
import { AlertCircle, CheckCircle, Hourglass, PauseCircle } from 'lucide-react';
import { useMemo } from 'react';

function TaskStatus({ task }: { task: ITask }) {
    const { status_msg = '', status } = task;

    const { alertColor, icon } = useMemo(() => {
        switch (status) {
            case ETaskStatus.OK:
            case ETaskStatus.FINISHED:
                return {
                    alertColor: 'green.400',
                    icon: <CheckCircle />,
                };
            case ETaskStatus.FAILED:
                return {
                    alertColor: 'error',
                    icon: <AlertCircle />,
                };
            case ETaskStatus.RUNNING:
            case ETaskStatus.RUNNING_SYNC:
                return {
                    alertColor: 'primary',
                    icon: <Spinner />,
                };
            case ETaskStatus.WAITING:
            case ETaskStatus.REQUESTED:
                return {
                    alertColor: 'blue.300',
                    icon: <Hourglass />,
                };
            case ETaskStatus.REMOVED:
            case ETaskStatus.STOPPED:
            case ETaskStatus.STOP_REQUESTED:
            case ETaskStatus.EMPTY:
                return {
                    alertColor: 'gray',
                    icon: <PauseCircle />,
                };
            default:
                return {
                    alertColor: 'warning',
                    icon: <QuestionIcon />,
                };
        }
    }, [status]);

    return (
        <Alert bgColor={alertColor} color="white" borderRadius="lg">
            <Box mr="2">{icon}</Box>
            <Box display="flex" flexDirection="column">
                <Heading textTransform="uppercase" size="xs">
                    {status || ''}
                </Heading>
                <Text fontSize="xs">{status_msg.trim()}</Text>
            </Box>
        </Alert>
    );
}

export default TaskStatus;
