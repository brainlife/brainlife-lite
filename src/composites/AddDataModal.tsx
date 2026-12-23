import DatasetModal from '@/composites/DatasetModal/DatasetModal';
import TableSkeleton from '@/ui/TableSkeleton';
import DataTable from '@/composites/DataTable/DataTable';
import { DataTableFiltersState, EMPTY_DATA_TABLE_FILTERS } from '@/domains/dataset/Dataset.helpers';
import { DataTableRow } from '@/composites/DataTable/useDataTableState';
import DataTableActionAddToProcessDialog from '@/domains/instance/DataTableActionAddToProcessDialog';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import useStageData from '@/domains/dataset/useStageData';
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Link,
    Slide,
    Typography,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { forwardRef, ReactNode, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function AddDataModalContent({
    isLoading,
    projectHasData,
    projectId,
    children,
}: {
    isLoading: boolean;
    projectHasData: boolean | undefined;
    projectId: string | undefined;
    children: ReactNode;
}) {
    if (isLoading) return <TableSkeleton />;
    if (projectHasData) return children;

    return (
        <Box sx={{ fontSize: 'body1.fontSize' }}>
            <Typography component="span" color="warning.main" sx={{ display: 'inline' }}>
                This project doesn't have any data yet.{' '}
            </Typography>
            <Link
                component={RouterLink}
                to={`/projects/${projectId}/workflow/data`}
                color="primary"
                sx={{ display: 'inline' }}
            >
                Click here to import data
            </Link>
        </Box>
    );
}

function AddDataModal({
    instanceId,
    isOpen,
    onClose,
    userId,
    token,
    refreshJwt,
}: {
    instanceId: string;
    isOpen: boolean;
    onClose: () => void;
    userId: string | undefined;
    token: string | undefined;
    refreshJwt: () => Promise<unknown>;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { mutateAsync, isPending } = useStageData();
    const [selectedRows, setSelectedRows] = useState<DataTableRow[]>([]);
    const [filters, setFilters] = useState<DataTableFiltersState>(EMPTY_DATA_TABLE_FILTERS);
    const [openedDatasetModal, setOpenedDatasetModal] = useState<string | undefined>(undefined);
    const {
        data: projectHasData,
        isLoading: hasOneIsLoading,
        isRefetching: hasOneIsRefetching,
    } = useQuery(datasetQueries.project.hasOne(projectId));

    // we want one task per dataset so that users dont get confused when they delete a staging task and
    // accidentally remove multiple datasets
    const handleAddData = () => {
        if (!instanceId) return;

        Promise.all(
            selectedRows.map((row) => {
                return mutateAsync({
                    instanceId: instanceId,
                    datasetIds: [row?._id ?? ''],
                });
            })
        )
            .then(() => {
                enqueueSnackbar({
                    message: 'Data added to process',
                    variant: 'success',
                });
                onClose();
            })
            .catch(() => {
                enqueueSnackbar({
                    message: 'There was an error',
                    variant: 'error',
                });
            });
    };

    const handleRowClick = (row: DataTableRow) => {
        setOpenedDatasetModal(row?._id);
    };

    const updateFilter = (updates: Partial<DataTableFiltersState>) => {
        setFilters((prev) => ({ ...prev, ...updates }));
    };

    useEffect(() => {
        if (isOpen) return;
        setFilters(EMPTY_DATA_TABLE_FILTERS);
    }, [isOpen]);

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            fullScreen
            slots={{ transition: Transition }}
            slotProps={{
                paper: { elevation: 0, sx: { bgcolor: 'background.default' } },
            }}
        >
            <DialogTitle sx={{ padding: '1rem 4rem 0.5rem 4rem' }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                    }}
                >
                    <Box>
                        <Typography variant="h6" sx={{ marginTop: '0.5rem' }}>
                            Add Data to Process
                        </Typography>
                        {projectHasData && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: 'body1.fontSize' }}>
                                Use the table below to select the data you want to add. You can group and filter by
                                different fields.
                            </Typography>
                        )}
                    </Box>
                    <IconButton onClick={onClose} sx={{ marginLeft: '1rem', padding: '4px' }} size="small">
                        <XIcon size={20} color="red" />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ padding: '0 4rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ flex: 1, width: '100%', overflow: 'hidden' }}>
                    <AddDataModalContent
                        isLoading={hasOneIsLoading || hasOneIsRefetching}
                        projectHasData={projectHasData}
                        projectId={projectId}
                    >
                        <DatasetModal
                            open={!!openedDatasetModal}
                            onClose={() => setOpenedDatasetModal(undefined)}
                            datasetId={openedDatasetModal}
                            userId={userId}
                            token={token}
                            refreshJwt={refreshJwt}
                        />
                        <DataTable
                            filters={filters}
                            updateFilter={updateFilter}
                            clearFilters={() => setFilters(EMPTY_DATA_TABLE_FILTERS)}
                            onRowClick={handleRowClick}
                            tableContainerProps={{
                                sx: { height: `calc(100vh - 290px)` },
                            }}
                            onSelectItems={setSelectedRows}
                            AddToProcessDialog={DataTableActionAddToProcessDialog}
                        />
                    </AddDataModalContent>
                </Box>
            </DialogContent>

            <DialogActions
                sx={{
                    padding: '1rem 4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                }}
            >
                <Button variant="outlined" color="error" sx={{ width: '250px' }} onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    sx={{ width: '250px' }}
                    onClick={handleAddData}
                    disabled={selectedRows.length === 0 || isPending}
                    startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
                >
                    Import {selectedRows.length > 0 ? selectedRows.length : ''} data objects
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default AddDataModal;
