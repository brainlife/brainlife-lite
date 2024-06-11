import { Spinner, Box, Heading } from '@chakra-ui/react';
import EditProjectPermissionsUsersAdmins from './EditProjectPermissionsUsersAdmins';
import EditProjectPermissionsUsersMembers from './EditProjectPermissionsUsersMembers';
import EditProjectPermissionsUsersGuests from './EditProjectPermissionsUsersGuests';

function EditProjectPermissionsUsers() {
    return (
        <Box mb="10">
            <Box mb="4">
                <Heading size="md" mb="2" color="primary.500">
                    User permissions
                </Heading>
            </Box>
            <Box>
                <EditProjectPermissionsUsersAdmins />
                <EditProjectPermissionsUsersMembers />
                <EditProjectPermissionsUsersGuests />
            </Box>
        </Box>
    );
}

export default EditProjectPermissionsUsers;
