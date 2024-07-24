import Navbar from '@/components/Navbar/Navbar';
import { Box, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function ProjectPageLoadingSkeleton() {
    return (
        <Box>
            <Box display="flex">
                <Box>
                    <Box
                        height="100vh"
                        w="270px"
                        minW="270px"
                        bgColor="gray.100"
                        p="4"
                        position="sticky"
                        top="0"
                        overflowY="auto"
                        overflowX="hidden"
                    >
                        <Skeleton h="80px" mb="2" />
                        <Skeleton h="80px" mb="2" />
                        <Skeleton h="80px" mb="2" />
                        <Skeleton h="80px" mb="2" />
                    </Box>
                </Box>
                <Box
                    w="100%"
                    margin={{
                        base: '0 1rem',
                        md: '0 2rem',
                        lg: '0 4rem',
                        xl: '0 6rem',
                    }}
                >
                    <Navbar />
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
        </Box>
    );
}

export default ProjectPageLoadingSkeleton;
