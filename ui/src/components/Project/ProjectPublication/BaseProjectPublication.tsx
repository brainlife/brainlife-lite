import { Box } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';

function BaseProjectPublication() {
    return (
        <Box my={6}>
            <Outlet />
        </Box>
    );
}

export default BaseProjectPublication;
