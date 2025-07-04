import { Box } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';

function ProjectWorkflowData() {
    return (
        <Box w="100%">
            <Outlet />
        </Box>
    );
}

export default ProjectWorkflowData;
