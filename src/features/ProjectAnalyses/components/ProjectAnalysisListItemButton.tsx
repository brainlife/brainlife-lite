import JupyterNotebookModal from '@features/ProjectAnalyses/components/JupyterNotebookModal';
import { ETaskStatus } from '@/models/Instance.model';
import useRerunTask from '@hooks/useRerunTask';
import useStopTask from '@hooks/useStopTask';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import { ExternalLink, Play, PlayCircle, PlayIcon, RotateCcw, Square } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import { RunCircle } from '@mui/icons-material';

function ProjectAnalysisListItemButton({
    status,
    taskId,
}: {
    status: ETaskStatus | undefined;
    taskId: string | undefined;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const [notebookIsOpen, setNotebookIsOpen] = useState(false);
    const { mutate: stopTask } = useStopTask();
    const { mutate: rerunTask } = useRerunTask();

    const color = useMemo(() => {
        switch (status) {
            case ETaskStatus.FAILED:
            case ETaskStatus.REMOVED:
                return 'error' as const;
            case ETaskStatus.RUNNING:
            case ETaskStatus.RUNNING_SYNC:
                return 'success' as const;
            case ETaskStatus.STOPPED:
                return 'primary' as const;
            default:
                return 'primary' as const;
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
                return '';
        }
    }, [status]);

    const buttonIcon = useMemo(() => {
        switch (status) {
            case ETaskStatus.FAILED:
                return <RotateCcw size={14} />;
            case ETaskStatus.RUNNING:
                return <PlayIcon size={14} />;
            case ETaskStatus.STOPPED:
                return null;
            default:
                return undefined;
        }
    }, [status]);

    const isLoading = useMemo(() => {
        return status === ETaskStatus.REQUESTED || status === ETaskStatus.STOP_REQUESTED;
    }, [status]);

    const handleRunTask = () => {
        if (!taskId) return;

        if (status === ETaskStatus.RUNNING) {
            setNotebookIsOpen(true);
        } else if (status === ETaskStatus.STOPPED || status === ETaskStatus.FAILED) {
            rerunTask(taskId, {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Running analysis. This may take a moment.',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error running this analysis',
                    });
                },
            });
        }
    };

    const handleStopTask = () => {
        if (!taskId) return;
        stopTask(taskId, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'Stopping analysis' });
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error stopping this analysis' });
            },
        });
    };

    const actionButtonSx = { minWidth: 108 };

    if (isLoading) {
        return (
            <Box sx={{ minWidth: 108, display: 'flex', justifyContent: 'center', py: 1 }}>
                <CircularProgress size={28} />
            </Box>
        );
    }

    return (
        <Box>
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
            <Stack spacing={1}>
                <Button
                    variant="contained"
                    disableElevation
                    color={color}
                    size="small"
                    onClick={handleRunTask}
                    startIcon={buttonIcon}
                    sx={actionButtonSx}
                >
                    {buttonText}
                </Button>
                {status === ETaskStatus.RUNNING && (
                    <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={handleStopTask}
                        startIcon={<Square size={14} />}
                        sx={actionButtonSx}
                    >
                        Stop
                    </Button>
                )}
            </Stack>
        </Box>
    );
}

export default ProjectAnalysisListItemButton;
