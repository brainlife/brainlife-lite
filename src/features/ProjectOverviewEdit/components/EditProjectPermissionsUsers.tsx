import { Box, Heading, Table, TableContainer, Tbody, Td, Th, Thead, Tr, Text } from '@chakra-ui/react';
import EditProjectPermissionsUsersAdmins from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersAdmins';
import EditProjectPermissionsUsersGuests from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersGuests';
import EditProjectPermissionsUsersMembers from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersMembers';
import styles from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsers.module.css';
import EditProjectPermissionsUsersCellAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellAllowed';
import EditProjectPermissionsUsersCellNotAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellNotAllowed';
import EditProjectPermissionsUsersCellMaybeAllowed from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsersCellMaybeAllowed';

function EditProjectPermissionsUsers() {
    return (
        <Box>
            <Box mb="4">
                <Heading size="md" mb="2" color="primary.400">
                    User permissions
                </Heading>
            </Box>
            <Box width="100%">
                <Box position="relative">
                    <TableContainer>
                        <Table size="sm">
                            <Thead>
                                <Tr>
                                    <Th className={`${styles['permissions-table-sticky-col']}`}>Roles</Th>
                                    <Th
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    ></Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        View project details
                                    </Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        Update project details and permissions
                                    </Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        View project data
                                    </Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        Update project data
                                    </Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        View participant info
                                    </Th>
                                    <Th maxW="150px" whiteSpace="wrap">
                                        Update project publications
                                    </Th>
                                </Tr>
                                <Tr>
                                    <Th className={`${styles['permissions-table-sticky-col']}`}></Th>
                                    <Th
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    ></Th>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            see project name, description, readme
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            update name, description, readme, project access, data agreements, and user
                                            permissions
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            view data objects pipelines, and completed jobs
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            run proceses, upload data, create pipelines, interact with the playground
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            view uploaded participant data
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Text color="muted" whiteSpace="wrap" maxW="150px">
                                            create a publication or update a current publication
                                        </Text>
                                    </Td>
                                </Tr>
                            </Thead>
                            <Tbody>
                                <Tr>
                                    <Td className={`${styles['permissions-table-sticky-col']}`}>
                                        <Heading size="sm">Admins</Heading>
                                    </Td>
                                    <Td
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    >
                                        <EditProjectPermissionsUsersAdmins />
                                    </Td>
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                </Tr>
                                <Tr>
                                    <Td className={`${styles['permissions-table-sticky-col']}`}>
                                        <Heading size="sm">Members</Heading>
                                    </Td>
                                    <Td
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    >
                                        <EditProjectPermissionsUsersMembers />
                                    </Td>
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                </Tr>
                                <Tr>
                                    <Td className={`${styles['permissions-table-sticky-col']}`}>
                                        <Heading size="sm">Guests</Heading>
                                    </Td>
                                    <Td
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    >
                                        <EditProjectPermissionsUsersGuests />
                                    </Td>
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellAllowed />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                </Tr>
                                <Tr>
                                    <Td py="4" className={`${styles['permissions-table-sticky-col']}`}>
                                        <Heading size="sm">Public</Heading>
                                    </Td>
                                    <Td
                                        className={`${styles['permissions-table-sticky-col']} ${styles['permissions-table-second-col']}`}
                                    ></Td>
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public or set as listed" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if project is public" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                    <EditProjectPermissionsUsersCellMaybeAllowed text="allowed if participant data is public" />
                                    <EditProjectPermissionsUsersCellNotAllowed />
                                </Tr>
                            </Tbody>
                        </Table>
                    </TableContainer>
                </Box>
                {/* <Box minW="250px">
                    <EditProjectPermissionsUsersAdmins />
                </Box>
                <Box minW="250px">
                    <EditProjectPermissionsUsersMembers />
                </Box>
                <Box minW="250px">
                    <EditProjectPermissionsUsersGuests />
                </Box> */}
                {/* <EditProjectPermissionsUsersMembers />
                <EditProjectPermissionsUsersGuests /> */}
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsUsers;
