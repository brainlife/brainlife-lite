import useStopTask from '@/domains/task/useStopTask';
import { IconButton, IconButtonOwnProps, Tooltip } from '@mui/material';
import { PauseCircle } from 'lucide-react';
import { useSnackbar } from 'notistack';

function ButtonStopTask({
    taskId,
    iconSize = 14,
    ...iconButtonProps
}: { iconSize?: number; taskId: string | undefined } & IconButtonOwnProps) {
    const { mutate: stopTask } = useStopTask();
    const { enqueueSnackbar } = useSnackbar();

    const handleStopTask = (event: React.MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();

        if (!taskId) return;
        stopTask(taskId, {
            onSuccess: () => {
                enqueueSnackbar({
                    message: 'Requested task stop',
                    variant: 'success',
                });
            },
            onError: () => {
                enqueueSnackbar({
                    message: 'There was an error',
                    variant: 'error',
                });
            },
        });
    };

    return (
        <Tooltip title="Stop task" placement="top">
            <IconButton
                size="small"
                onClick={handleStopTask}
                {...iconButtonProps}
                sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    ':hover': {
                        bgcolor: 'primary.dark',
                    },
                    ...iconButtonProps.sx,
                }}
            >
                <PauseCircle size={iconSize} />
            </IconButton>
        </Tooltip>
    );
}

export default ButtonStopTask;
