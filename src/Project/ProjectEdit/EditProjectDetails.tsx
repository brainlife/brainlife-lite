import { Box } from '@chakra-ui/react';
import EditProjectDetailsName from './EditProjectDetailsName';
import EditProjectDetailsDescription from './EditProjectDetailsDescription';
import EditProjectDetailsAvatar from './EditProjectDetailsAvatar';
import EditProjectDetailsReadMe from './EditProjectDetailsReadMe';

function EditProjectDetails() {
    return (
        <Box my="4">
            <EditProjectDetailsName />
            <EditProjectDetailsDescription />
            <EditProjectDetailsAvatar />
            <EditProjectDetailsReadMe />
        </Box>
    );
}

export default EditProjectDetails;
