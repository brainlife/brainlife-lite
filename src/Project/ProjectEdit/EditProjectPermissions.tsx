import { Box } from '@chakra-ui/react';
import EditProjectPermissionsAccessPolicy from './EditProjectPermissionsAccessPolicy';
import EditProjectPermissionsAgreements from './EditProjectPermissionsAgreements';
import EditProjectPermissionsUsers from './EditProjectPermissionsUsers';
import EditProjectPermissionsParticipantsInfo from './EditProjectPermissionsParticipantInfo';

function EditProjectPermissions() {
    return (
        <Box my="4">
            <EditProjectPermissionsUsers />
            <EditProjectPermissionsAccessPolicy />
            <EditProjectPermissionsParticipantsInfo />
            <EditProjectPermissionsAgreements />
        </Box>
    );
}

export default EditProjectPermissions;
