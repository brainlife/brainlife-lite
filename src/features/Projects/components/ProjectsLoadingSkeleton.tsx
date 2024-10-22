import { Box, Skeleton } from '@chakra-ui/react';

function ProjectsLoadingSkeleton() {
    return (
        <Box display="flex" p="2" alignItems="center" w="100%">
            <Skeleton h="80px" w="100%" />
        </Box>
    );
}

export default ProjectsLoadingSkeleton;
