import { Box } from '@chakra-ui/react';
import EditProjectPermissionsAccessPolicy from './EditProjectPermissionsAccessPolicy';
import EditProjectPermissionsAgreements from './EditProjectPermissionsAgreements';
import EditProjectPermissionsUsers from './EditProjectPermissionsUsers';
import EditProjectPermissionsParticipantsInfo from './EditProjectPermissionsParticipantInfo';

function EditProjectPermissions() {
    return (
        <Box my="4">
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectPermissionsUsers />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectPermissionsAccessPolicy />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectPermissionsParticipantsInfo />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectPermissionsAgreements />
            </Box>
        </Box>
    );
}

export default EditProjectPermissions;
