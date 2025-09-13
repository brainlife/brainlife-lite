import ConfirmationDialog from '@/components/ConfirmationDialog';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import useDeleteInstance from '@/hooks/useDeleteInstance';
import useDeleteTaskById from '@/hooks/useDeleteTaskById';
import { ITask } from '@/models/Instance.model';
import { Box, Button } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RowSelectionState, Table } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function ProcessesTableActions({ table }: { table: Table<ITask>; selected: RowSelectionState }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const queryClient = useQueryClient();
    const { mutateAsync: deleteTask } = useDeleteTaskById();
    const { mutateAsync: deleteInstance } = useDeleteInstance();
    const [isOpen, setIsOpen] = useState(false);
    const { enqueueSnackbar } = useSnackbar();

    // get all selected rows, either grouped or not
    const selected = table.getGroupedSelectedRowModel().rows;
    const isGrouped = table.getState().grouping.length > 0;

    const handleDeleteTasks = async (ok: boolean | undefined) => {
        if (!ok || !selected.length) {
            setIsOpen(false);
            return;
        }

        try {
            if (isGrouped) {
                const instanceIds = selected.map((row) => row.original.instance_id).filter((id) => id !== undefined);
                await Promise.all(
                    instanceIds.map((instanceId) => {
                        return deleteInstance({ instanceId: instanceId });
                    })
                );
                const cached = queryClient.getQueryData(
                    instanceTasksCompositeQueries.group.id(data?.group_id).queryKey
                );
                if (!cached) return;

                const update = [...cached.filter((instance) => !instanceIds.includes(instance?.instance._id ?? ''))];
                queryClient.setQueryData(instanceTasksCompositeQueries.group.id(data?.group_id).queryKey, update);
            } else {
                await Promise.all(
                    selected.map((row) => {
                        if (!row.original._id || !row.original.instance_id)
                            throw new Error('No task id or instance id');
                        return deleteTask({ taskId: row.original._id });
                    })
                );
                const cached = queryClient.getQueryData(
                    instanceTasksCompositeQueries.group.id(data?.group_id).queryKey
                );
                if (!cached) return;

                const update = cached
                    .map((instanceTasks) => {
                        return {
                            ...instanceTasks,
                            tasks: [
                                ...instanceTasks.tasks.filter(
                                    (task) => !selected.some((row) => row.original._id === task._id)
                                ),
                            ],
                        };
                    })
                    .filter((instanceTasks) => instanceTasks.tasks.length > 0);

                queryClient.setQueryData(instanceTasksCompositeQueries.group.id(data?.group_id).queryKey, update);
            }

            enqueueSnackbar({
                message: `Successfully requested deletion of ${selected.length} task${selected.length > 1 ? 's' : ''}`,
                variant: 'success',
            });
        } catch (error) {
            console.error(error);
            enqueueSnackbar({
                message: `There was an error`,
                variant: 'error',
            });
        }

        table.resetRowSelection();
        setIsOpen(false);
    };

    return (
        <Box>
            <ConfirmationDialog
                isOpen={isOpen}
                onClose={handleDeleteTasks}
                title="Are you sure you want to delete the selected tasks?"
                modalContent="This action cannot be undone."
            />
            {selected.length > 0 && (
                <Button
                    onClick={() => setIsOpen(true)}
                    // onClick={() => handleDeleteTasks(true)}
                    sx={{
                        fontSize: '10px',
                        padding: '3px 6px',
                        whiteSpace: 'nowrap',
                        marginRight: '4px',
                    }}
                    size="small"
                    variant="contained"
                    disableElevation
                    color="error"
                >
                    <TrashIcon style={{ marginRight: '4px' }} size={14} />
                    Delete ({selected.length})
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableActions;
