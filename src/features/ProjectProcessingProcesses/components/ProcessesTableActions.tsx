import ConfirmationDialog from '@/components/ConfirmationDialog';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import useDeleteInstance from '@/domains/instance/useDeleteInstance';
import { Box, Button } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Table } from '@tanstack/react-table';
import { TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { ProcessesTableRow } from '../processesTable.types';

function ProcessesTableDelete({ table }: { table: Table<ProcessesTableRow> }) {
    const queryClient = useQueryClient();
    const { processesSidePanelInstance, closeProcessesSidePanel } = useProjectProcessingNavigation();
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

            queryClient.invalidateQueries({ queryKey: instanceQueries.project.root() });

            if (processesSidePanelInstance && instanceIds.includes(processesSidePanelInstance)) {
                closeProcessesSidePanel();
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
        <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <ConfirmationDialog
                isOpen={isOpen}
                onClose={(ok) => void handleDeleteInstances(ok)}
                title="Are you sure you want to delete the selected processes?"
                modalContent="This action cannot be undone."
            />
            {selectedRows.length > 0 && (
                <Button
                    onClick={() => setIsOpen(true)}
                    sx={{
                        typography: 'body2',
                        padding: '3px 6px',
                        whiteSpace: 'nowrap',
                    }}
                    size="small"
                    variant="contained"
                    color="error"
                >
                    <TrashIcon style={{ marginRight: '4px' }} size={14} />
                    Delete ({selectedRows.length})
                </Button>
            )}
        </Box>
    );
}

export default ProcessesTableDelete;
