import { Box, Heading } from '@chakra-ui/react';
import EditProjectPermissionsUsersAdmins from './EditProjectPermissionsUsersAdmins';
import EditProjectPermissionsUsersGuests from './EditProjectPermissionsUsersGuests';
import EditProjectPermissionsUsersMembers from './EditProjectPermissionsUsersMembers';

function EditProjectPermissionsUsers() {
    return (
        <Box mb="10">
            <Box mb="4">
                <Heading size="md" mb="2" color="primary.400">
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
