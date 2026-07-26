import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';
import TableSkeleton from '@/components/TableSkeleton';
import DataTable from '@/features/ProjectData/components/DataTable';
import { datasetQueries } from '@/hooks/datasetQueries';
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
import { forwardRef, useMemo, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import useStageData from '../../../hooks/useStageData';
import { EDatasetStatus } from '@/models/Dataset.model';
import { DataTableRow } from '@/features/ProjectData/hooks/useDataTableState';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function AddDataModal({ instanceId, isOpen, onClose }: { instanceId: string; isOpen: boolean; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const {
        data: dataset,
        isLoading: getDatasetIsLoading,
        isRefetching,
    } = useQuery(datasetQueries.project.id(projectId, undefined));
    const { enqueueSnackbar } = useSnackbar();
    const { mutateAsync, isPending } = useStageData();
    const [selectedRows, setSelectedRows] = useState<DataTableRow[]>([]);
    const instanceTasks = useGetInstanceTasksObj();
    const { data: datasets } = useQuery(datasetQueries.project.id(projectId, undefined));

    const disabledDatasetIds = useMemo(() => {
        const disabledDatasetIds = new Set<string>();

        instanceTasks?.tasks.forEach((task) => {
            task.config?._inputs?.forEach((input) => {
                if (input.dataset_id) {
                    disabledDatasetIds.add(input.dataset_id);
                }
            });
            task.config?._outputs?.forEach((output) => {
                if (output.dataset_id) {
                    disabledDatasetIds.add(output.dataset_id);
                }
            });
        });

        datasets?.datasets?.forEach((dataset) => {
            if (dataset.status === EDatasetStatus.FAILED && dataset._id) {
                disabledDatasetIds.add(dataset._id);
            }
        });

        return disabledDatasetIds;
    }, [instanceTasks, datasets]);

    const isLoading = getDatasetIsLoading || isRefetching;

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
                    message: 'Data added to pipeline',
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

    const projectHasData = dataset?.datasets && dataset?.datasets.length > 0;

    return (
        <Dialog open={isOpen} onClose={onClose} fullScreen slots={{ transition: Transition }}>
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
                            Add Data to Playground
                        </Typography>
                        {projectHasData && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }}>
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
                <Box sx={{ flex: 1, width: '100%' }}>
                    {isLoading ? (
                        <TableSkeleton />
                    ) : projectHasData ? (
                        <DataTable
                            tableContainerProps={{
                                sx: { height: `calc(100vh - 290px)` },
                            }}
                            onSelectItems={setSelectedRows}
                            disabledDatasetIds={disabledDatasetIds}
                        />
                    ) : (
                        <Box sx={{ fontSize: '0.875rem' }}>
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
                    )}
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
                    disableElevation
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
