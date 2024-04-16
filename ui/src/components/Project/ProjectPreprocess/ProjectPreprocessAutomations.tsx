import { Box } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';

function ProjectPreprocessAutomations() {
    return (
        <Box mb="8">
            <Outlet />
        </Box>
    );
}

export default ProjectPreprocessAutomations;
