import AppRoutesStyles from '@/AppRoutes.styles';
import { SIDEBAR_WIDTH } from '@/components/Sidebar/Sidebar';
import { Box, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function ProjectPageLoadingSkeleton() {
    return (
        <Box display="flex">
            <Box>
                <Box
                    height="100vh"
                    w={`${SIDEBAR_WIDTH}px`}
                    minW={`${SIDEBAR_WIDTH}px`}
                    bgColor="gray.700"
                    p="4"
                    position="sticky"
                    top="0"
                    overflowY="auto"
                    overflowX="hidden"
                >
                    <Skeleton h="400px" mb="4" />
                    <Skeleton h="230px" mb="2" />
                </Box>
            </Box>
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
