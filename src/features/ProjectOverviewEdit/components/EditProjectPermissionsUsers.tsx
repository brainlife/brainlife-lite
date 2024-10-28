import { Box, Heading, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react';
import EditProjectPermissionsUsersAdmins from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersAdmins';
import EditProjectPermissionsUsersCellMaybeAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellMaybeAllowed';
import EditProjectPermissionsUsersCellNotAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellNotAllowed';
import EditProjectPermissionsUsersGuests from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersGuests';
import EditProjectPermissionsUsersMembers from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersMembers';

function EditProjectPermissionsUsers() {
    return (
        <Box>
            <Box width="100%">
                <Box position="relative">
                    <TableContainer bgColor="currBgColor" p="4">
                        <Table size="sm">
                            <Thead>
                                <Tr>
                                    <Th borderRight="1px solid" borderColor="gray.200">
                                        Roles
                                    </Th>
                                    <Th
                                        borderRight="1px solid"
                                        borderColor="gray.200"
                                        whiteSpace="wrap"
                                        verticalAlign="top"
                                    >
                                        <Heading fontSize="12px">View project details</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            see project name, description, readme
                                        </Text>
                                    </Th>
                                    <Th
                                        borderRight="1px solid"
                                        borderColor="gray.200"
                                        whiteSpace="wrap"
                                        verticalAlign="top"
                                    >
                                        <Heading fontSize="12px">Update project details and permissions</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            update name, description, readme, project access, data agreements, and user
                                            permissions
                                        </Text>
                                    </Th>
                                    <Th
                                        borderRight="1px solid"
                                        borderColor="gray.200"
                                        whiteSpace="wrap"
                                        verticalAlign="top"
                                    >
                                        <Heading fontSize="12px">View project data</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            view data objects pipelines, and completed jobs
                                        </Text>
                                    </Th>
                                    <Th
                                        borderRight="1px solid"
                                        borderColor="gray.200"
                                        whiteSpace="wrap"
                                        verticalAlign="top"
                                    >
                                        <Heading fontSize="12px">Update project data</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            run processes, upload data, create pipelines, interact with the playground
                                        </Text>
                                    </Th>
                                    <Th
                                        borderRight="1px solid"
                                        borderColor="gray.200"
                                        whiteSpace="wrap"
                                        verticalAlign="top"
                                    >
                                        <Heading fontSize="12px">View participant info</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            view uploaded participant data
                                        </Text>
                                    </Th>
                                    <Th whiteSpace="wrap" verticalAlign="top">
                                        <Heading fontSize="12px">Update project publications</Heading>
                                        <Text
                                            fontWeight="normal"
                                            letterSpacing="normal"
                                            fontSize="10px"
                                            lineHeight="normal"
                                            textTransform="none"
                                        >
                                            create a publication or update a current publication
                                        </Text>
                                    </Th>
                                </Tr>
                            </Thead>
                            <Tbody>
                                <Tr borderTop="2px solid" borderColor="lightgray">
                                    <Td py="4">
                                        <Heading size="sm">Public</Heading>
                                    </Td>
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public or set as listed" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if participant data is public" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                </Tr>
                                <EditProjectPermissionsUsersAdmins />
                                <EditProjectPermissionsUsersMembers />
                                <EditProjectPermissionsUsersGuests />
                            </Tbody>
                        </Table>
                    </TableContainer>
                </Box>
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsUsers;
