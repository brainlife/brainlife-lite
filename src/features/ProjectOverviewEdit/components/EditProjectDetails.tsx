import { Box } from '@chakra-ui/react';
import EditProjectDetailsName from '@features/ProjectOverviewEdit/components/EditProjectDetailsName';
import EditProjectDetailsDescription from '@features/ProjectOverviewEdit/components/EditProjectDetailsDescription';
import EditProjectDetailsAvatar from '@features/ProjectOverviewEdit/components/EditProjectDetailsAvatar';
import EditProjectDetailsReadMe from '@features/ProjectOverviewEdit/components/EditProjectDetailsReadMe';

function EditProjectDetails() {
    return (
        <Box my="4">
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectDetailsName />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectDetailsDescription />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg" mb="10">
                <EditProjectDetailsAvatar />
            </Box>
            <Box bgColor="currBgColor" p="6" borderRadius="lg">
                <EditProjectDetailsReadMe />
            </Box>
        </Box>
    );
}

export default EditProjectDetails;
