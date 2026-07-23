import ConfirmationDialog from '@/components/ConfirmationDialog';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import { Box, Button, Tooltip } from '@mui/material';
import { Download, Trash } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import DataTableFooterActionCopy from './DataTableFooterActionCopy';
import type { DataTableInstance, DataTableRowInstance } from '../hooks/useDataTableState';

function DataTableHeaderActions({
    selectedItems,
    table,
}: {
    selectedItems: DataTableRowInstance[];
    table: DataTableInstance;
}) {
    const { mutate, isPending } = useDeleteDatasets();
    const { projectId } = useParams<{ projectId: string }>();
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);

    const hasSelectedItems = selectedItems.length > 0;

    const onCloseConfirmationModal = (ok: boolean | undefined) => {
        if (!projectId) return;
        if (!ok) {
            setConfirmationModalIsOpen(false);
            return;
        } else {
            mutate(
                {
                    projectId: projectId,
                    datasetIds: selectedItems.map((item) => item.original._id as string),
                },
                {
                    onSuccess: () => {
                        enqueueSnackbar('Dataset(s) deleted', {
                            variant: 'success',
                        });
                        table.resetRowSelection();
                    },
                    onError: (err) => {
                        console.error(err);
                        enqueueSnackbar('There was an error', {
                            variant: 'error',
                        });
                    },
                    onSettled: () => {
                        setConfirmationModalIsOpen(false);
                    },
                }
            );
        }
    };

    return (
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', mr: 1 }}>
            {hasSelectedItems && (
                <>
                    <ConfirmationDialog
                        isLoading={isPending}
                        isOpen={confirmationModalIsOpen}
                        onClose={onCloseConfirmationModal}
                        title="Are you sure you want to delete the selected datasets?"
                        modalContent=""
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Tooltip title="Delete selected datasets">
                            <Button
                                onClick={() => setConfirmationModalIsOpen(true)}
                                color="error"
                                size="small"
                                variant="contained"
                                disableElevation
                                startIcon={<Trash size={16} />}
                            >
                                Delete ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        <Tooltip title="Download selected datasets (not yet implemented)">
                            <Button
                                color="info"
                                size="small"
                                variant="contained"
                                disableElevation
                                disabled
                                startIcon={<Download size={16} />}
                            >
                                Download ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        <DataTableFooterActionCopy selectedItems={selectedItems} />
                    </Box>
                </>
            )}
        </Box>
    );
}

export default DataTableHeaderActions;
