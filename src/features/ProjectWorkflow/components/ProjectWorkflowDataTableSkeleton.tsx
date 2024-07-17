import { Skeleton, TableContainer, Table, Tbody, Td, Th, Thead, Tr } from '@chakra-ui/react';

function ProjectWorkflowDataTableSkeleton() {
    return (
        <TableContainer>
            <Table>
                <Thead>
                    <Tr>
                        <Th>
                            <Skeleton w="100%" h="30px" />
                        </Th>
                        <Th>
                            <Skeleton w="100%" h="30px" />
                        </Th>
                        <Th>
                            <Skeleton w="100%" h="30px" />
                        </Th>
                        <Th>
                            <Skeleton w="100%" h="30px" />
                        </Th>
                    </Tr>
                </Thead>
                <Tbody>
                    <Tr>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                    </Tr>
                    <Tr>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                    </Tr>
                    <Tr>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                    </Tr>
                    <Tr>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                    </Tr>
                    <Tr>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                        <Td px="0">
                            <Skeleton w="100%" h="30px" borderRadius="0" />
                        </Td>
                    </Tr>
                </Tbody>
            </Table>
        </TableContainer>
    );
}

export default ProjectWorkflowDataTableSkeleton;
