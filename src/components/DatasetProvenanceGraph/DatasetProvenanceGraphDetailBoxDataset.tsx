import DatatypeChakra from '@/components/DatatypeChakra';
import useGetDatasetById from '@/hooks/useGetDatasetById';
import { IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Spinner, Text } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';

function DatasetProvenanceGraphDetailBoxDataset({ node }: { node: IProvDatasetNode }) {
    const { data: dataset, isLoading: datasetIsLoading } = useGetDatasetById(node.datasetId);
    const { data: datatype, isLoading: datatypeIsLoading } = useGetDataTypeById(node.datatype?.id);

    if (datasetIsLoading || datatypeIsLoading) {
        return (
            <Box
                className="detail-box"
                borderColor="gray.500"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <Spinner width="50px" height="50px" color="gray.500" />
            </Box>
        );
    }

    if (!dataset || !datatype) {
        return (
            <Box className="detail-box" borderColor="error" display="flex" justifyContent="center" alignItems="center">
                <Text color="error" display="flex" alignItems="center">
                    <WarningIcon marginRight="8px" />
                    Could not find dataset!
                </Text>
            </Box>
        );
    }

    return (
        <Box className="detail-box" borderColor="gray.500">
            <Box display="flex" justifyContent="space-between">
                <Heading mb="4px" size="sm" color="gray.500">
                    Dataset
                    {node.storage === 'copy' && ` (copy)`}
                </Heading>
                <Text size="small">{prettyBytes(dataset?.size || 0)}</Text>
            </Box>
            <Box>
                <DatatypeChakra
                    size="md"
                    noOfLines={5}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    validator={!!datatype?.validator || false}
                    useShortName={false}
                    tags={node.tags || []}
                    datatypeTags={node.datatypeTags || []}
                    name={node.datatype?.name || ''}
                />
            </Box>
            <Text fontSize="sm" color="muted">
                {datatype?.desc || ''}
            </Text>
            <Text fontSize="sm">Project: {node.project?.name || ''}</Text>
            {node?.meta?.subject && (
                <Box display="flex" fontSize="small">
                    <Text width="80px">Subject:</Text>
                    <Text>{`${node?.meta?.subject}`}</Text>
                </Box>
            )}
            {node?.meta?.session && (
                <Box display="flex" fontSize="small">
                    <Text width="80px">Session:</Text>
                    <Text>{`${node?.meta?.session}`}</Text>
                </Box>
            )}
            {node?.meta?.run && (
                <Box display="flex" fontSize="small">
                    <Text width="80px">Run:</Text>
                    <Text>{`${node?.meta?.run}`}</Text>
                </Box>
            )}
        </Box>
    );
}

export default DatasetProvenanceGraphDetailBoxDataset;
