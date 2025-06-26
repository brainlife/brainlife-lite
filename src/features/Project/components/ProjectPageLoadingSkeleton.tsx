import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function ProjectPageLoadingSkeleton() {
    return (
        <Box>
            <Box w="100%" pt="4" margin={AppRoutesStyles.margin}>
                <Box display="flex" mb="6">
                    <SkeletonCircle mr="4" width="80px" h="80px" />
                    <Box w="100%">
                        <Skeleton w="100%" mb="4" h="40px" />
                        <SkeletonText noOfLines={4} />
                    </Box>
                </Box>
                <Skeleton h="100px" mb="4" />
                <Skeleton h="100px" mb="4" />
                <Skeleton h="100px" mb="4" />
            </Box>
        </Box>
    );
}

export default ProjectPageLoadingSkeleton;
