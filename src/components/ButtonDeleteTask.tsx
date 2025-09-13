import useDeleteTaskById from '@/hooks/useDeleteTaskById';
import { IconButtonOwnProps, Tooltip } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import LoadingIconButton from './LoadingIconButton';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { useParams } from 'react-router-dom';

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
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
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

                    if (!project?.group_id) return;
                    const cached = queryClient.getQueryData(
                        instanceTasksCompositeQueries.group.id(project?.group_id).queryKey
                    );
                    if (!cached) return;

                    const foundInstanceIndex = cached.findIndex((instance) => instance.instance._id === instanceId);
                    if (foundInstanceIndex < 0) return;

                    const update = [...cached];
                    update[foundInstanceIndex] = {
                        ...update[foundInstanceIndex],
                        tasks: cached[foundInstanceIndex].tasks.filter((task) => task._id !== taskId),
                    };

                    if (update[foundInstanceIndex].tasks.length === 0) {
                        update.splice(foundInstanceIndex, 1);
                    }

                    queryClient.setQueryData(
                        instanceTasksCompositeQueries.group.id(project?.group_id).queryKey,
                        update
                    );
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
