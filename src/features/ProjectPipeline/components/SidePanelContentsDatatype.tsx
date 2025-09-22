import DatasetModal from '@/components/DatasetModal/DatasetModal';
import Datatype from '@/components/Datatype';
import { datasetQueries } from '@/hooks/datasetQueries';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { IDataset } from '@/models/Dataset.model';
import { datatypesAreCompatible } from '@/utils/Datatype.helpers';
import { getId } from '@/utils/common';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import usePipelineSidePanelState from '../hooks/usePipelineSidePanelState';

function SidePanelContentsDatatype({
    datatypeId,
    datatypeTags,
}: {
    datatypeId: string | undefined;
    datatypeTags: string[] | undefined;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { close } = usePipelineSidePanelState();
    const { data: datatype, isLoading: datatypeLoading, isError: datatypeError } = useGetDataTypeById(datatypeId);
    const [selectedDataset, setSelectedDataset] = useState<string>();
    const {
        data: projectDatasets,
        isLoading: datasetsLoading,
        isError: datasetsError,
    } = useQuery(datasetQueries.project.id(projectId, undefined));

    const compatibleDatasets = useMemo(() => {
        if (!projectDatasets?.datasets || !datatypeId || !datatype) return [];
        return projectDatasets.datasets.filter((dataset) => {
            return datatypesAreCompatible(
                {
                    datatype: getId(datatype),
                    datatypeTags: datatypeTags,
                },
                {
                    datatype: getId(dataset.datatype),
                    datatypeTags: dataset.datatype_tags,
                },
                true
            );
        });
    }, [projectDatasets?.datasets, datatypeId, datatype, datatypeTags]);

    const isLoading = datatypeLoading || datasetsLoading;
    const isError = datatypeError || datasetsError;

    if (isLoading) {
        return (
            <Box sx={{ padding: '1rem', height: '100%', width: '100%' }}>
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
        <Box sx={{ padding: '1rem', boxSizing: 'border-box', width: '100%', height: '100%', overflow: 'hidden' }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                <Box>
                    <Datatype
                        name={datatype.name || ''}
                        datatypeTags={datatypeTags ?? []}
                        useShortName
                        displayMode="multi-line"
                        size="lg"
                        annotations={[]}
                    />
                    <Typography variant="body2" color="text.secondary">
                        {compatibleDatasets.length} dataset{compatibleDatasets.length !== 1 ? 's' : ''} found
                    </Typography>
                </Box>
                <IconButton onClick={close} size="small" color="error">
                    <XIcon />
                </IconButton>
            </Box>

            <DatasetModal
                open={!!selectedDataset}
                onClose={() => setSelectedDataset(undefined)}
                datasetId={selectedDataset}
            />

            {compatibleDatasets.length > 0 ? (
                <TableContainer component={Paper} sx={{ mt: 2, overflow: 'auto', height: 'calc(100% - 80px)' }}>
                    <Table size="small" sx={{ width: '100%' }} stickyHeader>
                        <TableHead>
                            <TableRow sx={{ fontSize: '12px' }}>
                                <TableCell sx={{ fontSize: 'inherit' }}>Subject</TableCell>
                                <TableCell sx={{ fontSize: 'inherit' }}>Description</TableCell>
                                <TableCell sx={{ fontSize: 'inherit' }}>Size</TableCell>
                                <TableCell sx={{ fontSize: 'inherit' }}>Created</TableCell>
                                <TableCell sx={{ fontSize: 'inherit' }}></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody sx={{ width: '100%' }}>
                            {compatibleDatasets.map((dataset: IDataset) => (
                                <TableRow key={dataset._id} sx={{ fontSize: '12px' }}>
                                    <TableCell sx={{ fontSize: 'inherit' }}>
                                        {`${dataset.meta?.subject}${dataset.meta?.session ? ` / ${dataset.meta?.session}` : ''}` ||
                                            '-'}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 'inherit' }}>{dataset.desc || '-'}</TableCell>
                                    <TableCell sx={{ fontSize: 'inherit', whiteSpace: 'nowrap' }}>
                                        {dataset.size ? `${prettyBytes(dataset.size)}` : '-'}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 'inherit' }}>
                                        {dataset.create_date ? new Date(dataset.create_date).toLocaleDateString() : '-'}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: 'inherit' }}>
                                        <Button
                                            size="small"
                                            sx={{ padding: '0px 4px' }}
                                            variant="outlined"
                                            onClick={() => setSelectedDataset(dataset._id)}
                                        >
                                            details
                                        </Button>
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
