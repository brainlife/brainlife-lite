import { Box, Card, Heading, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

function Projects() {
    return (
        <Box py={5}>
            <Heading mb={4} fontWeight={600} size="xl" color="primary">
                My Projects
            </Heading>

            <Card padding={4} width={'md'}>
                <SkeletonCircle size="10" mb={2} />
                <SkeletonText noOfLines={5} spacing="4" />
            </Card>
        </Box>
    );
}

export default Projects;
