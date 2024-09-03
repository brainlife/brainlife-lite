import { Box, Button, Spinner, useToast } from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import useRerunTask from '@hooks/useRerunTask';
import useStopTask from '@hooks/useStopTask';
import JupyterNotebookModal from '@features/ProjectAnalyses/components/JupyterNotebookModal';
import { ETaskStatus } from '@/models/Instance.model';

export enum BrainlifeGALauncherStatusMessage {
    WAITING_FOR_PORT = 'waiting for port to open',
    SERVICE_STARTED = 'service started',
}

function ProjectAnalysisListItemButton({
    status,
    taskId,
    statusMessage,
}: {
    status: ETaskStatus | undefined;
    taskId: string | undefined;
    statusMessage?: string;
}) {
    const toast = useToast();
    const [notebookIsOpen, setNotebookIsOpen] = useState(false);
    const { mutate: stopTask } = useStopTask();
    const { mutate: rerunTask } = useRerunTask();

    const color = useMemo(() => {
        switch (status) {
            case ETaskStatus.FAILED:
            case ETaskStatus.REMOVED:
                return 'red';
            case ETaskStatus.RUNNING:
            case ETaskStatus.RUNNING_SYNC:
                return 'green';
            case ETaskStatus.STOPPED:
                return 'primary';
            default:
                return undefined;
        }
    }, [status]);

    const buttonText = useMemo(() => {
        switch (status) {
            case ETaskStatus.FAILED:
                return 'Retry';
            case ETaskStatus.RUNNING:
                return 'Open';
            case ETaskStatus.STOPPED:
                return 'Start';
            default:
                // this button is in some sort of loading state, not visible
                return '';
        }
    }, [status]);

    const isLoading = useMemo(() => {
        const statusMessageLowerCase = (statusMessage || '').toLocaleLowerCase();
        return (
            status === ETaskStatus.REQUESTED ||
            status === ETaskStatus.STOP_REQUESTED ||
            statusMessageLowerCase === BrainlifeGALauncherStatusMessage.WAITING_FOR_PORT ||
            statusMessageLowerCase === BrainlifeGALauncherStatusMessage.SERVICE_STARTED
        );
    }, [status, statusMessage]);

    const handleRunTask = () => {
        if (!taskId) return;
        const statusMessageLowerCase = (statusMessage || '').toLocaleLowerCase();

        if (
            status === ETaskStatus.RUNNING &&
            statusMessageLowerCase !== BrainlifeGALauncherStatusMessage.SERVICE_STARTED &&
            statusMessageLowerCase !== BrainlifeGALauncherStatusMessage.WAITING_FOR_PORT
        ) {
            setNotebookIsOpen(true);
        } else if (status === ETaskStatus.STOPPED || status === ETaskStatus.FAILED) {
            rerunTask(taskId, {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Running task',
                        description: 'This may take a moment',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error running the task',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            });
        }
    };

    const handleStopTask = () => {
        if (!taskId) return;
        stopTask(taskId, {
            onSuccess: () => {
                toast({
                    status: 'success',
                    title: 'Stopping task',
                    position: 'top-right',
                    isClosable: true,
                });
            },
            onError: () => {
                toast({
                    status: 'error',
                    title: 'There was an error stopping the task',
                    position: 'top-right',
                    isClosable: true,
                });
            },
        });
    };

    return (
        <Box>
            {isLoading ? (
                <Box w="120px" color="primary.600" display="flex" justifyContent="center">
                    <Spinner size="lg" />
                </Box>
            ) : (
                <>
                    {notebookIsOpen && (
                        <JupyterNotebookModal
                            taskId={taskId}
                            onCloseAndDeactivateNotebook={() => {
                                setNotebookIsOpen(false);
                                handleStopTask();
                            }}
                            isOpen={notebookIsOpen}
                            onClose={() => setNotebookIsOpen(false)}
                        />
                    )}
                    <Box display="flex" flexDirection="column">
                        <Button mr="4" colorScheme={color} size="sm" w="120px" onClick={handleRunTask}>
                            {buttonText}
                        </Button>
                        {status === 'running' && (
                            <Button w="120px" mt="2" colorScheme="red" size="sm" onClick={handleStopTask}>
                                Stop
                            </Button>
                        )}
                    </Box>
                </>
            )}
        </Box>
    );
}

export default ProjectAnalysisListItemButton;
