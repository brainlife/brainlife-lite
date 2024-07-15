import { Box } from '@chakra-ui/react';
import EditProjectPermissionsAccessPolicy from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAccessPolicy';
import EditProjectPermissionsAgreements from '@features/ProjectOverviewEdit/components/EditProjectPermissionsAgreements';
import EditProjectPermissionsUsers from '@features/ProjectOverviewEdit/components/EditProjectPermissionsUsers';
import EditProjectPermissionsParticipantsInfo from '@features/ProjectOverviewEdit/components/EditProjectPermissionsParticipantInfo';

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
