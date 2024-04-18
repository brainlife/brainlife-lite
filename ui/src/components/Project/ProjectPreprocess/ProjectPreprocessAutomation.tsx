import { Box, Button, Link as ChakraLink, Heading, Text, useDisclosure } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import useGetPipelineById from '../../../hooks/useGetPipelineById';
import ProjectPreprocessAutomationFlowchart from './ProjectPreprocessAutomationFlowchart';
import { AddIcon } from '@chakra-ui/icons';
import ProjectPreprocessAutomationFlowchartModalAddApp from './ProjectPreprocessAutomationFlowchartModalAddApp';

function ProjectPreprocessAutomation() {
    const { isOpen, onClose, onOpen } = useDisclosure();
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb="4">
                <Heading size="md">{pipeline.name}</Heading>
                <ProjectPreprocessAutomationFlowchartModalAddApp onClose={onClose} isOpen={isOpen} />
                <Button onClick={onOpen} size="md" leftIcon={<AddIcon />} colorScheme="primary" variant="solid">
                    Add new app to automation
                </Button>
            </Box>
            <ProjectPreprocessAutomationFlowchart {...pipeline} />
        </Box>
    );
}

export default ProjectPreprocessAutomation;
