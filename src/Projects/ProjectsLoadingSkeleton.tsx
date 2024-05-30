import { Box, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function ProjectsLoadingSkeleton() {
    return (
        <Box display="flex" p="2" alignItems="center">
            <SkeletonCircle m="6" width="40px" height="40px" />
            <Box w="100%" display="flex" flexDirection="column">
                <Skeleton h="20px" mb="6" />
                <SkeletonText noOfLines={3} />
            </Box>
        </Box>
    );
}

export default ProjectsLoadingSkeleton;
