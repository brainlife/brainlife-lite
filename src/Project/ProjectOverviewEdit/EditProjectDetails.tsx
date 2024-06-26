import { Box } from '@chakra-ui/react';
import EditProjectDetailsName from './EditProjectDetailsName';
import EditProjectDetailsDescription from './EditProjectDetailsDescription';
import EditProjectDetailsAvatar from './EditProjectDetailsAvatar';
import EditProjectDetailsReadMe from './EditProjectDetailsReadMe';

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
