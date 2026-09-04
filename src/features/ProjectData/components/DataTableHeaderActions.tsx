import ConfirmationDialog from '@/components/ConfirmationDialog';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import { Box, Button, Tooltip } from '@mui/material';
import { List, Trash, X } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import type { DataTableInstance, DataTableRowInstance } from '../hooks/useDataTableState';
import DataTableActionAddToProcessDialog from './DataTableActionAddToProcessDialog';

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
    const [addToProcessIsOpen, setAddToProcessIsOpen] = useState(false);

    const hasSelectedItems = selectedItems.length > 0;
    const selectedDatasetIds = selectedItems.map((item) => item.original._id).filter((id): id is string => !!id);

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
        <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
            {hasSelectedItems && (
                <>
                    <ConfirmationDialog
                        isLoading={isPending}
                        isOpen={confirmationModalIsOpen}
                        onClose={onCloseConfirmationModal}
                        title="Are you sure you want to delete the selected datasets?"
                        modalContent=""
                    />
                    <DataTableActionAddToProcessDialog
                        open={addToProcessIsOpen}
                        datasetIds={selectedDatasetIds}
                        onClose={() => setAddToProcessIsOpen(false)}
                    />
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 0.75,
                            '& .MuiButton-root': {
                                fontSize: '0.65rem',
                                py: 0.25,
                                px: 1,
                                minHeight: 0,
                            },
                            '& .MuiButton-startIcon': {
                                mr: 0.5,
                                '& svg': { width: 14, height: 14 },
                            },
                        }}
                    >
                        <Tooltip title="Deselect all selected datasets">
                            <Button
                                onClick={() => table.resetRowSelection()}
                                size="small"
                                variant="outlined"
                                startIcon={<X size={14} />}
                            >
                                Deselect ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        {/* <Tooltip title="Download selected datasets (not yet implemented)">
                            <Button
                                color="info"
                                size="small"
                                variant="contained"
                                disableElevation
                                disabled
                                startIcon={<Download size={14} />}
                            >
                                Download ({selectedItems.length})
                            </Button>
                        </Tooltip> */}
                        <Tooltip title="Stage selected datasets to a process">
                            <Button
                                onClick={() => setAddToProcessIsOpen(true)}
                                size="small"
                                variant="contained"
                                disableElevation
                                startIcon={<List size={14} />}
                            >
                                Stage to process ({selectedItems.length})
                            </Button>
                        </Tooltip>
                        <CopyDatasetsToProjectButton datasetIds={selectedDatasetIds}>
                            Copy ({selectedItems.length})
                        </CopyDatasetsToProjectButton>
                        <Tooltip title="Delete selected datasets">
                            <Button
                                onClick={() => setConfirmationModalIsOpen(true)}
                                color="error"
                                size="small"
                                variant="contained"
                                disableElevation
                                startIcon={<Trash size={14} />}
                            >
                                Delete ({selectedItems.length})
                            </Button>
                        </Tooltip>
                    </Box>
                </>
            )}
        </Box>
    );
}

export default DataTableHeaderActions;
