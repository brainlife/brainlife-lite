import { Box, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function ProjectsLoadingSkeleton() {
    return (
        <Box display="flex" p="2" alignItems="center" w="100%">
            <Box>
                <SkeletonCircle m="6" width="50px" height="50px" />
            </Box>
            <Box w="100%" display="flex" flexDirection="column">
                <Skeleton h="20px" mb="6" />
                <SkeletonText noOfLines={3} />
            </Box>
        </Box>
    );
}

export default ProjectsLoadingSkeleton;
