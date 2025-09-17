import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { datasetQueries } from '@/hooks/datasetQueries';
import { IDataset } from '@/models/Dataset.model';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    IconButton,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useMemo } from 'react';
import { XIcon } from 'lucide-react';
import usePipelineSidePanelState from '../hooks/usePipelineSidePanelState';

function SidePanelContentsDatatype({ datatypeId }: { datatypeId: string }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { close } = usePipelineSidePanelState();
    const { data: datatype, isLoading: datatypeLoading, isError: datatypeError } = useGetDataTypeById(datatypeId);
    const {
        data: projectDatasets,
        isLoading: datasetsLoading,
        isError: datasetsError,
    } = useQuery(datasetQueries.project.id(projectId, undefined));

    // Filter datasets by datatype
    const filteredDatasets = useMemo(() => {
        if (!projectDatasets?.datasets || !datatypeId) return [];
        return projectDatasets.datasets.filter((dataset: IDataset) => dataset.datatype?._id === datatypeId);
    }, [projectDatasets?.datasets, datatypeId]);

    const isLoading = datatypeLoading || datasetsLoading;
    const isError = datatypeError || datasetsError;

    if (isLoading) {
        return (
            <Box sx={{ padding: '1rem', display: 'flex', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return (
            <Box sx={{ padding: '1rem', width: '100%' }}>
                <Alert sx={{ width: '100%' }} severity="error">
                    Failed to load datatype or datasets
                </Alert>
            </Box>
        );
    }

    if (!datatype) {
        return (
            <Box sx={{ padding: '1rem' }}>
                <Alert severity="warning">Datatype not found</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ padding: '1rem' }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                <Box>
                    <Typography variant="h6" gutterBottom>
                        {datatype.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {filteredDatasets.length} dataset{filteredDatasets.length !== 1 ? 's' : ''} found
                    </Typography>
                </Box>
                <IconButton onClick={close} size="small" color="error">
                    <XIcon />
                </IconButton>
            </Box>

            {filteredDatasets.length > 0 ? (
                <TableContainer component={Paper} sx={{ mt: 2 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Subject</TableCell>
                                <TableCell>Session</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Size</TableCell>
                                <TableCell>Created</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredDatasets.map((dataset: IDataset) => (
                                <TableRow key={dataset._id}>
                                    <TableCell>{dataset.meta?.subject || '-'}</TableCell>
                                    <TableCell>{dataset.meta?.session || '-'}</TableCell>
                                    <TableCell>{dataset.desc || '-'}</TableCell>
                                    <TableCell>
                                        {dataset.size ? `${(dataset.size / (1024 * 1024)).toFixed(2)} MB` : '-'}
                                    </TableCell>
                                    <TableCell>
                                        {dataset.create_date ? new Date(dataset.create_date).toLocaleDateString() : '-'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                    No datasets found for this datatype in the current project.
                </Typography>
            )}
        </Box>
    );
}

export default SidePanelContentsDatatype;
