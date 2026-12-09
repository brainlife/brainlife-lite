import CompatibleViewerDialog from '@/features/CompatibleViewer/CompatibleViewerDialog';
import { ComboViewer, isCompatibleSelection } from '@/features/CompatibleViewer/scene';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataset } from '@/models/Dataset.model';
import { useQuery } from '@tanstack/react-query';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import DownloadDatasetsModal from '@/components/DatasetDownload/DownloadDatasetsModal';
import useDownloadAccess from '@/hooks/useDownloadAccess';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Button, Menu, MenuItem, Tooltip } from '@mui/material';
import { ChevronDown, Download, Layers, Play, Trash, X } from 'lucide-react';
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
    const { canEdit } = useProjectPrivileges(projectId);
    const [confirmationModalIsOpen, setConfirmationModalIsOpen] = useState(false);
    const [addToProcessIsOpen, setAddToProcessIsOpen] = useState(false);
    const [downloadIsOpen, setDownloadIsOpen] = useState(false);
    const { canDownload, disabledReason } = useDownloadAccess(projectId);

    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
    const [comboViewer, setComboViewer] = useState<ComboViewer>('mrview');
    const [viewerAnchor, setViewerAnchor] = useState<HTMLElement | null>(null);
    const [comboDatasets, setComboDatasets] = useState<IDataset[] | null>(null);

    const selectedComboDatasets: IDataset[] = [
        ...new Map(
            selectedItems
                .filter((item) => !item.getIsGrouped())
                .map((item) => [
                    item.original._id,
                    { ...item.original, datatype: datatypeMap?.get(item.original.datatype)?.datatype },
                ])
        ).values(),
    ];
    const compatibleViewers = (['mrview', 'itksnap'] as const).filter((viewer) =>
        isCompatibleSelection(selectedComboDatasets, viewer)
    );
    const showComboButton = !!projectId && !!datatypeMap && compatibleViewers.length > 0;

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
            {comboDatasets && projectId && (
                <CompatibleViewerDialog
                    projectId={projectId}
                    viewer={comboViewer}
                    initialDatasets={comboDatasets}
                    onClose={() => setComboDatasets(null)}
                />
            )}
            {hasSelectedItems && (
                <>
                    {downloadIsOpen && (
                        <DownloadDatasetsModal
                            datasetIds={selectedDatasetIds}
                            onClose={() => setDownloadIsOpen(false)}
                        />
                    )}
                    {canEdit && (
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
                        </>
                    )}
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
                        <Tooltip title={disabledReason ?? 'Download selected datasets'}>
                            <span>
                                <Button
                                    color="info"
                                    size="small"
                                    variant="contained"
                                    disableElevation
                                    disabled={!canDownload}
                                    onClick={() => setDownloadIsOpen(true)}
                                    startIcon={<Download size={14} />}
                                >
                                    Download ({selectedItems.length})
                                </Button>
                            </span>
                        </Tooltip>
                        {showComboButton && (
                            <Tooltip describeChild title="Choose a viewer for the selected datasets">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<Layers size={14} />}
                                    endIcon={<ChevronDown size={14} />}
                                    aria-haspopup="menu"
                                    aria-controls={viewerAnchor ? 'combined-viewer-menu' : undefined}
                                    aria-expanded={!!viewerAnchor}
                                    onClick={(event) => setViewerAnchor(event.currentTarget)}
                                >
                                    Visualize together
                                </Button>
                            </Tooltip>
                        )}
                        <Menu
                            id="combined-viewer-menu"
                            anchorEl={viewerAnchor}
                            open={!!viewerAnchor && showComboButton}
                            onClose={() => setViewerAnchor(null)}
                        >
                            {(['mrview', 'itksnap'] as const).map((viewer) => (
                                <MenuItem
                                    key={viewer}
                                    disabled={!compatibleViewers.includes(viewer)}
                                    onClick={() => {
                                        setComboViewer(viewer);
                                        setComboDatasets(selectedComboDatasets);
                                        setViewerAnchor(null);
                                    }}
                                >
                                    {viewer === 'itksnap' ? 'ITK-SNAP' : 'MrView'}
                                </MenuItem>
                            ))}
                        </Menu>
                        {canEdit && (
                            <Tooltip title="Stage selected datasets to a process">
                                <Button
                                    onClick={() => setAddToProcessIsOpen(true)}
                                    size="small"
                                    variant="contained"
                                    startIcon={<Play size={14} />}
                                >
                                    Stage to process ({selectedItems.length})
                                </Button>
                            </Tooltip>
                        )}
                        <CopyDatasetsToProjectButton datasetIds={selectedDatasetIds}>
                            Copy ({selectedItems.length})
                        </CopyDatasetsToProjectButton>
                        {canEdit && (
                            <Tooltip title="Delete selected datasets">
                                <Button
                                    onClick={() => setConfirmationModalIsOpen(true)}
                                    color="error"
                                    size="small"
                                    variant="contained"
                                    startIcon={<Trash size={14} />}
                                >
                                    Delete ({selectedItems.length})
                                </Button>
                            </Tooltip>
                        )}
                        <Tooltip title="Deselect all selected datasets">
                            <Button onClick={() => table.resetRowSelection()} size="small" startIcon={<X size={14} />}>
                                Deselect ({selectedItems.length})
                            </Button>
                        </Tooltip>
                    </Box>
                </>
            )}
        </Box>
    );
}

export default DataTableHeaderActions;
