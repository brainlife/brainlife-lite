import { WarningIcon } from '@chakra-ui/icons';
import { Box, Link as ChakraLink, IconButton, Text, useDisclosure } from '@chakra-ui/react';
import useGetPipelineById from '@hooks/useGetPipelineById';
import { useNavigate, useParams } from 'react-router-dom';
import AppRoutesStyles from '../../../AppRoutes.styles';
import ProjectWorkflowAutomationFlowchart from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationFlowchart';

function ProjectWorkflowAutomation() {
    const { onToggle } = useDisclosure();
    const navigate = useNavigate();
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
            <Box margin={AppRoutesStyles.margin}>
                <Box my="6px" display="flex" justifyContent="space-between" textAlign="center">
                    <ChakraLink fontSize="sm" onClick={() => navigate(-1)} color="primary">
                        Go back to previous page
                    </ChakraLink>
                    <Box>
                        <IconButton onClick={() => onToggle()} colorScheme="orange" size="sm" aria-label="warnings">
                            <WarningIcon />
                        </IconButton>
                    </Box>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 44px)">
                <ProjectWorkflowAutomationFlowchart pipeline={pipeline} />
            </Box>
        </Box>
    );
}

export default ProjectWorkflowAutomation;
