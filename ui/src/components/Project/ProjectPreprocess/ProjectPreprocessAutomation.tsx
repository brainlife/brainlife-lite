import { Box, Heading, Text } from '@chakra-ui/react';
import { IPipeline } from '../../../hooks/useGetPipelines';
import { useParams } from 'react-router-dom';
import useGetPipelineById from '../../../hooks/useGetPipelineById';

function ProjectPreprocessAutomation() {
    const { automationId } = useParams<{ automationId: string }>();
    const pipeline = useGetPipelineById(automationId);

    if (!pipeline) {
        return (
            <Box>
                <Text color="warning">No pipeline exists for this ID</Text>
            </Box>
        );
    }

    return (
        <Box mt="6">
            <Heading size="md">{pipeline.name}</Heading>
        </Box>
    );
}

export default ProjectPreprocessAutomation;
