import DatatypeChakra from '@/components/DatatypeChakra';
import { IProvOutputNode } from '@/hooks/useGetDatasetProvenance';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { WarningIcon } from '@chakra-ui/icons';
import { Box, Heading, Spinner, Text } from '@chakra-ui/react';

function DatasetProvenanceGraphDetailBoxOutput({ node }: { node: IProvOutputNode }) {
    const { data: datatype, isLoading } = useGetDataTypeById(node.datatype?.id);

    if (isLoading) {
        return (
            <Box
                className="detail-box"
                borderColor="gray.300"
                display="flex"
                justifyContent="center"
                alignItems="center"
            >
                <Spinner width="50px" height="50px" color="gray.300" />
            </Box>
        );
    }

    if (!datatype) {
        return (
            <Box className="detail-box" borderColor="error" display="flex" justifyContent="center" alignItems="center">
                <Text color="error" display="flex" alignItems="center">
                    <WarningIcon marginRight="8px" />
                    Could not find datatype!
                </Text>
            </Box>
        );
    }

    return (
        <Box className="detail-box" borderColor="gray.300">
            <Heading mb="4px" size="sm" color="gray.300">
                App Output
            </Heading>
            <Text fontSize="sm">{node.outputId || ''}</Text>
            <DatatypeChakra
                size="md"
                noOfLines={5}
                supportsJupyterNotebook={datatype?.groupAnalysis || false}
                validator={!!datatype?.validator || false}
                useShortName={false}
                name={node.datatype?.name || ''}
                datatypeTags={node.datatypeTags || []}
                tags={node.tags || []}
            />
            <Text fontSize="sm" color="muted" mt="4px">
                {datatype?.desc || ''}
            </Text>
        </Box>
    );
}

export default DatasetProvenanceGraphDetailBoxOutput;
