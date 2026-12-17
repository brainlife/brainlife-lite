import ConfirmationDialog from '@/ui/ConfirmationDialog';
import CopyDatasetsToProjectButton from '@/composites/CopyDatasetsToProjectButton';
import DownloadDatasetButton from './DownloadDatasetButton';
import VisualizeDatatypeButton from '@/domains/datasetViewer/VisualizeDatatypeButton';
import DataTableActionAddToProcessDialog from '@/domains/instance/DataTableActionAddToProcessDialog';
import { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import useDeleteDatasets from '@/domains/dataset/useDeleteDatasets';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { Box, IconButton, Tooltip } from '@mui/material';
import { Download, Eye, Play, Trash } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

const iconButtonSx = { p: 0.5 } as const;

function DatasetModalActions({
    dataset,
    userId,
    refreshJwt,
    availableDatasets,
    canDelete,
    onDeleted,
    jwt,
}: {
    dataset: IDatasetDetail | undefined;
    userId: string | undefined;
    refreshJwt: () => Promise<unknown>;
    availableDatasets: IDataset[];
    canDelete: boolean;
    onDeleted: () => void;
    /** Signed-in user's token, for the dataset download link. */
    jwt: string | undefined;
}) {
    const { projectId } = useParams<{ projectId: string | undefined }>();
    const { mutate: deleteDatasets, isPending: deleteDatasetsIsPending } = useDeleteDatasets();

    const [vizMenuAnchor, setVizMenuAnchor] = useState<HTMLElement | null>(null);
    const [downloadMenuAnchor, setDownloadMenuAnchor] = useState<HTMLElement | null>(null);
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
                    jwt={jwt}
                />
            )}

            <CopyDatasetsToProjectButton
                datasetIds={datasetId ? [datasetId] : []}
                userId={userId}
                refreshJwt={refreshJwt}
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
