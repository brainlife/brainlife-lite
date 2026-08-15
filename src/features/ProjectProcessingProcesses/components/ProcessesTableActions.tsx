import ConfirmationDialog from '@/components/ConfirmationDialog';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import useDeleteInstance from '@/hooks/useDeleteInstance';
import { Box, Button } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Table } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ProcessesTableRow } from '../processesTable.types';

function ProcessesTableActions({ table }: { table: Table<ProcessesTableRow> }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const queryClient = useQueryClient();
    const { mutateAsync: deleteInstance } = useDeleteInstance();
    const [isOpen, setIsOpen] = useState(false);
    const { enqueueSnackbar } = useSnackbar();

    const selectedRows = table.getSelectedRowModel().rows;

    const handleDeleteInstances = async (ok: boolean | undefined) => {
        if (!ok || !selectedRows.length) {
            setIsOpen(false);
            return;
        }

        try {
            const instanceIds = selectedRows.map((row) => row.original.instance._id).filter((id): id is string => !!id);

            await Promise.all(instanceIds.map((instanceId) => deleteInstance({ instanceId })));

            const cached = queryClient.getQueryData(instanceTasksCompositeQueries.group.id(data?.group_id).queryKey);
            if (cached) {
                const update = cached.filter(
                    (instanceTasks) => !instanceIds.includes(instanceTasks.instance._id ?? '')
                );
                queryClient.setQueryData(instanceTasksCompositeQueries.group.id(data?.group_id).queryKey, update);
            }

            enqueueSnackbar({
                message: `Successfully requested deletion of ${instanceIds.length} process${instanceIds.length > 1 ? 'es' : ''}`,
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
                onClose={handleDeleteInstances}
                title="Are you sure you want to delete the selected processes?"
                modalContent="This action cannot be undone."
            />
            {selectedRows.length > 0 && (
                <Button
                    onClick={() => setIsOpen(true)}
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
                    Delete ({selectedRows.length})
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableActions;
