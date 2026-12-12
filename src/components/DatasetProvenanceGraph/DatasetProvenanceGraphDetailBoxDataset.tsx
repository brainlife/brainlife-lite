import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { IProvDatasetNode } from '@/domains/dataset/useGetDatasetProvenance';
import useGetDataTypeById from '@/domains/datatype/useGetDataTypeById';
import { Box, Skeleton, Table, TableBody, TableCell, TableContainer, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import Datatype from '@/domains/datatype/Datatype';
import DatasetProvenanceGraphDetailBoxFrame from './DatasetProvenanceGraphDetailBoxFrame';

function DatasetProvenanceGraphDetailBoxDataset({ node }: { node: IProvDatasetNode }) {
    const { data: dataset, isLoading: datasetIsLoading } = useQuery(datasetQueries.detail(node.datasetId));
    const { data: datatype, isLoading: datatypeIsLoading } = useGetDataTypeById(node.datatype?.id);

    if (datasetIsLoading || datatypeIsLoading) {
        return (
            <DatasetProvenanceGraphDetailBoxFrame
                borderColor="gray.500"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <Skeleton width="100%" height="100%" sx={{ transform: 'none', transformOrigin: '0 0' }} />
            </DatasetProvenanceGraphDetailBoxFrame>
        );
    }

    if (!dataset || !datatype) {
        return (
            <DatasetProvenanceGraphDetailBoxFrame
                sx={{ borderColor: 'error.main', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
            >
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }} color="error">
                    <AlertTriangle style={{ marginRight: '8px' }} />
                    Could not find dataset!
                </Typography>
            </DatasetProvenanceGraphDetailBoxFrame>
        );
    }

    return (
        <DatasetProvenanceGraphDetailBoxFrame>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography
                    variant="body2"
                    sx={{
                        fontSize: '12px',
                        backgroundColor: 'gray',
                        borderRadius: '4px',
                        padding: '0.2rem 0.4rem',
                        color: 'white',
                    }}
                    color="gray"
                >
                    Dataset
                    {node.storage === 'copy' && ` (copy)`}
                </Typography>
                {dataset.size && (
                    <Typography variant="body2" sx={{ fontSize: '12px', marginLeft: '1rem' }} color="gray">
                        {prettyBytes(dataset?.size || 0)}
                    </Typography>
                )}
            </Box>
            <Box sx={{ margin: '0.5rem 0' }}>
                <Datatype
                    size="md"
                    displayMode="multi-line"
                    name={node.datatype?.name || ''}
                    useShortName={false}
                    datatypeTags={node.datatypeTags || []}
                    annotations={node.tags || []}
                    supportsGroupAnalysis={datatype.groupAnalysis ?? false}
                    supportsValidation={!!datatype?.validator}
                />
                <Typography variant="body2" color="gray" sx={{ fontSize: '12px' }}>
                    {datatype?.desc || ''}
                </Typography>
            </Box>
            <TableContainer>
                <Table size="small" sx={{ fontSize: '12px' }}>
                    <TableBody>
                        <TableRow>
                            <TableCell sx={{ fontSize: 'inherit' }}>Project</TableCell>
                            <TableCell sx={{ fontSize: 'inherit' }}>{node.project?.name}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell sx={{ fontSize: 'inherit' }}>Subject</TableCell>
                            <TableCell sx={{ fontSize: 'inherit' }}>{node?.meta?.subject}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell sx={{ fontSize: 'inherit' }}>Session</TableCell>
                            <TableCell
                                sx={{ fontSize: 'inherit', color: node.meta?.session ? 'inherit' : 'warning.main' }}
                            >
                                {node.meta?.session || 'no session'}
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell sx={{ fontSize: 'inherit' }}>Run</TableCell>
                            <TableCell
                                sx={{ fontSize: 'inherit', color: node.meta?.session ? 'inherit' : 'warning.main' }}
                            >
                                {node.meta?.run || 'no run'}
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </TableContainer>
        </DatasetProvenanceGraphDetailBoxFrame>
    );
}

export default DatasetProvenanceGraphDetailBoxDataset;
