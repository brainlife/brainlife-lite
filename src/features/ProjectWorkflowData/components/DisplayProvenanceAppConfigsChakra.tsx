import { IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { Box, Table, TableContainer, Tbody, Td, Text, Tr } from '@chakra-ui/react';

function DisplayProvenanceAppConfigsChakra({ config }: { config: IProvTaskNode['_config'] }) {
    if (!config || Object.keys(config).length === 0) {
        return (
            <Text fontSize="small" color="warning">
                No configs
            </Text>
        );
    }

    return (
        <Box>
            <TableContainer>
                <Table size="xs" variant="simple">
                    <Tbody>
                        {Object.entries(config).map(([key, value]) => {
                            const showDefault = value.default !== undefined && value.v !== value.default;

                            return (
                                <Tr key={key} fontSize="xx-small" fontFamily="monospace">
                                    <Td>
                                        <Text>{key}</Text>
                                    </Td>
                                    <Td px="12px">
                                        <Text wordBreak="break-word" whiteSpace="break-spaces">{`${value.v}`}</Text>
                                    </Td>
                                    <Td>
                                        {showDefault && (
                                            <Text color="muted">
                                                {value.default !== undefined || value.default !== null
                                                    ? `Default ${value.default}`
                                                    : ''}
                                            </Text>
                                        )}
                                    </Td>
                                </Tr>
                            );
                        })}
                    </Tbody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default DisplayProvenanceAppConfigsChakra;
