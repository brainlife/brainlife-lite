import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';

function ProjectWorkflowPipelinesSkeleton() {
    return (
        <>
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="start">
                <Heading color="primary" size="md">
                    Pipelines
                </Heading>
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Playground
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>not automatic</b>. You need to manually add apps and data to these pipelines
                    to get them to process your project data. These pipelines can be converted into automatic pipelines.
                </Text>
                <Text color="muted" fontSize="sm">
                    These pipelines can be converted into automatic pipelines.
                </Text>
            </Box>
            <Box>
                <Skeleton h="80px" />
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Automatic Pipelines
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>automatic</b>. When they are set to <b>active</b>, they will automatically
                    continue to process project data until there is nothing left to process.
                </Text>
            </Box>
            <Skeleton h="80px" />
        </>
    );
}

export default ProjectWorkflowPipelinesSkeleton;
