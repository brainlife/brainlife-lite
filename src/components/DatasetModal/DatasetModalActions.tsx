import DownloadDatasetsModal from '@/components/DatasetDownload/DownloadDatasetsModal';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import DownloadDatasetButton from '@/components/DownloadDatasetButton';
import VisualizeDatatypeButton from '@/components/VisualizeDatatypeButton';
import DataTableActionAddToProcessDialog from '@/features/ProjectData/components/DataTableActionAddToProcessDialog';
import { IDatasetDetail } from '@/hooks/datasetQueries';
import useDeleteDatasets from '@/hooks/useDeleteDatasets';
import { IDataset } from '@/models/Dataset.model';
import { Box, IconButton, Tooltip } from '@mui/material';
import { Download, Eye, Play, Trash } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

const iconButtonSx = { p: 0.5 } as const;

function DatasetModalActions({
    dataset,
    availableDatasets,
    canDelete,
    onDeleted,
}: {
    dataset: IDatasetDetail | undefined;
    availableDatasets: IDataset[];
    canDelete: boolean;
    onDeleted: () => void;
}) {
    const { projectId } = useParams<{ projectId: string | undefined }>();
    const { mutate: deleteDatasets, isPending: deleteDatasetsIsPending } = useDeleteDatasets();

    const [vizMenuAnchor, setVizMenuAnchor] = useState<HTMLElement | null>(null);
    const [downloadMenuAnchor, setDownloadMenuAnchor] = useState<HTMLElement | null>(null);
    const [downloadIsOpen, setDownloadIsOpen] = useState(false);
    const [addToProcessIsOpen, setAddToProcessIsOpen] = useState(false);
    const [deleteConfirmationIsOpen, setDeleteConfirmationIsOpen] = useState(false);

    const datasetId = dataset?._id;
    const hasDataset = !!datasetId;

    const handleCloseDeleteConfirmation = (ok: boolean) => {
        if (!ok) {
            setDeleteConfirmationIsOpen(false);
            return;
        }
        if (!datasetId || !projectId) return;

        deleteDatasets(
            {
                projectId,
                datasetIds: [datasetId],
            },
            {
                onSuccess: () => {
                    enqueueSnackbar('Removed dataset', { variant: 'success' });
                    onDeleted();
                },
                onError: () => {
                    enqueueSnackbar('There was an error', { variant: 'error' });
                },
                onSettled: () => {
                    setDeleteConfirmationIsOpen(false);
                },
            }
        );
    };

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, pb: 0.5 }} gap={1}>
            <Tooltip title="Visualize">
                <span>
                    <IconButton
                        size="medium"
                        aria-label="Visualize"
                        disabled={!hasDataset}
                        onClick={(event) => setVizMenuAnchor(event.currentTarget)}
                        sx={iconButtonSx}
                    >
                        <Eye size={20} />
                    </IconButton>
                </span>
            </Tooltip>
            <VisualizeDatatypeButton
                hideTrigger
                menuAnchorEl={vizMenuAnchor}
                onMenuClose={() => setVizMenuAnchor(null)}
                dataset={dataset}
                availableDatasets={availableDatasets}
                openInModal
            />

            <Tooltip title="Download">
                <span>
                    <IconButton
                        size="medium"
                        aria-label="Download"
                        disabled={!hasDataset}
                        onClick={(event) => setDownloadMenuAnchor(event.currentTarget)}
                        sx={iconButtonSx}
                    >
                        <Download size={20} />
                    </IconButton>
                </span>
            </Tooltip>
            {downloadMenuAnchor && (
                <DownloadDatasetButton
                    hideTrigger
                    menuAnchorEl={downloadMenuAnchor}
                    onMenuClose={() => setDownloadMenuAnchor(null)}
                    dataset={dataset}
                    onDownloadDataset={() => setDownloadIsOpen(true)}
                />
            )}
            {downloadIsOpen && datasetId && (
                <DownloadDatasetsModal datasetIds={[datasetId]} onClose={() => setDownloadIsOpen(false)} />
            )}

            <CopyDatasetsToProjectButton
                datasetIds={datasetId ? [datasetId] : []}
                iconButton
                disabled={!hasDataset}
                sx={iconButtonSx}
            />

            <Tooltip title="Stage to process">
                <span>
                    <IconButton
                        size="medium"
                        aria-label="Stage to process"
                        disabled={!hasDataset}
                        onClick={() => setAddToProcessIsOpen(true)}
                        sx={iconButtonSx}
                    >
                        <Play size={20} />
                    </IconButton>
                </span>
            </Tooltip>
            {addToProcessIsOpen && (
                <DataTableActionAddToProcessDialog
                    open={addToProcessIsOpen}
                    datasetIds={datasetId ? [datasetId] : []}
                    onClose={() => setAddToProcessIsOpen(false)}
                />
            )}

            <Tooltip title={canDelete ? 'Delete' : 'You need to be a project member to delete'}>
                <span>
                    <IconButton
                        size="medium"
                        aria-label="Delete"
                        color="error"
                        disabled={!canDelete || !hasDataset || deleteDatasetsIsPending}
                        onClick={() => setDeleteConfirmationIsOpen(true)}
                        sx={iconButtonSx}
                    >
                        <Trash size={20} />
                    </IconButton>
                </span>
            </Tooltip>
            <ConfirmationDialog
                isOpen={deleteConfirmationIsOpen}
                onClose={handleCloseDeleteConfirmation}
                title="Are you sure you want to delete this dataset?"
                modalContent="This action cannot be undone."
                okButtonText="Delete"
                isLoading={deleteDatasetsIsPending}
            />
        </Box>
    );
}

export default DatasetModalActions;
