import useDeleteTaskById from '@/hooks/useDeleteTaskById';
import { instanceQueries } from '@/hooks/instanceQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { IconButtonOwnProps, Tooltip } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import LoadingIconButton from './LoadingIconButton';
import { useQueryClient } from '@tanstack/react-query';

function ButtonDeleteTask({
    taskId,
    instanceId,
    iconSize = 14,
    ...iconButtonProps
}: {
    iconSize?: number;
    instanceId: string | undefined;
    taskId: string | undefined;
} & IconButtonOwnProps) {
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteTask, isPending } = useDeleteTaskById();

    const handleRemoveTask = (event: React.MouseEvent) => {
        event.stopPropagation();

        deleteTask(
            { taskId: taskId },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Requested task remove',
                        variant: 'success',
                    });

                    queryClient.invalidateQueries({ queryKey: taskQueries.byInstanceId.root() });
                    queryClient.invalidateQueries({ queryKey: taskQueries.filters() });
                    queryClient.invalidateQueries({ queryKey: taskQueries.project.root() });
                    queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });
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
            <LoadingIconButton
                size="small"
                isLoading={isPending}
                onClick={handleRemoveTask}
                loaderSize={14}
                loadingColor="secondary"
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
            </LoadingIconButton>
        </Tooltip>
    );
}

export default ButtonDeleteTask;
