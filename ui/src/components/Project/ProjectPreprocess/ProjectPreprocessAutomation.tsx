import { Box, Link as ChakraLink, Heading, Text } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import useGetPipelineById from '../../../hooks/useGetPipelineById';
import ProjectPreprocessAutomationFlowchart from './ProjectPreprocessAutomationFlowchart';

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
        <Box>
            <Box mb="4">
                <ChakraLink as={Link} to="../automations" color="primary">
                    Go back to automations
                </ChakraLink>
            </Box>
            <Heading mb="4" size="md">
                {pipeline.name}
            </Heading>
            <ProjectPreprocessAutomationFlowchart {...pipeline} />
        </Box>
    );
}

export default ProjectPreprocessAutomation;
