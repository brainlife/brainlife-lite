import useRerunTask from '@/domains/task/useRerunTask';
import { IconButton, IconButtonOwnProps, Tooltip } from '@mui/material';
import { RefreshCcw } from 'lucide-react';
import { useSnackbar } from 'notistack';

function ButtonRerunTask({
    taskId,
    iconSize = 14,
    ...iconButtonProps
}: { iconSize?: number; taskId: string | undefined } & IconButtonOwnProps) {
    const { mutate: rerunTask } = useRerunTask();
    const { enqueueSnackbar } = useSnackbar();

    const handleRerunTask = (event: React.MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();

        if (!taskId) return;
        rerunTask(taskId, {
            onSuccess: () => {
                enqueueSnackbar({
                    message: 'Requested task rerun',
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
        <Tooltip title="Rerun task" placement="top">
            <IconButton
                onClick={handleRerunTask}
                size="small"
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
                <RefreshCcw size={iconSize} />
            </IconButton>
        </Tooltip>
    );
}

export default ButtonRerunTask;
