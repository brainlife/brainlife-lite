import useRemoveTask from '@/hooks/useRemoveTask';
import { IconButton, IconButtonOwnProps, Tooltip } from '@mui/material';
import { PauseCircle, Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';

function ButtonRemoveTask({
    taskId,
    instanceId,
    groupId,
    iconSize = 14,
    ...iconButtonProps
}: {
    iconSize?: number;
    groupId: number | undefined;
    instanceId: string | undefined;
    taskId: string | undefined;
} & IconButtonOwnProps) {
    const { mutate: removeTask } = useRemoveTask();
    const { enqueueSnackbar } = useSnackbar();

    const handleRemoveTask = (event: React.MouseEvent) => {
        event.stopPropagation();

        if (!taskId || !instanceId || groupId === undefined || groupId === null) return;
        removeTask(
            {
                taskId: taskId,
                instanceId: instanceId,
                groupId: groupId,
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Requested task remove',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error',
                        variant: 'error',
                    });
                },
            }
        );
    };

    return (
        <Tooltip title="Delete task" placement="top">
            <IconButton
                size="small"
                onClick={handleRemoveTask}
                {...iconButtonProps}
                sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    ':hover': {
                        bgcolor: 'secondary.dark',
                    },
                    ...iconButtonProps.sx,
                }}
            >
                <Trash2 size={iconSize} />
            </IconButton>
        </Tooltip>
    );
}

export default ButtonRemoveTask;
