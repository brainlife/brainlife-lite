import { AddIcon } from '@chakra-ui/icons';
import { Box, Button } from '@chakra-ui/react';
import useGetPipelines from '@hooks/useGetPipelines';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflow/components/ProjectWorkflowAutomationsListItem';

function ProjectWorkflowAutomationsList() {
    const { pipelines } = useGetPipelines();
    return (
        <Box>
            <Box display="flex" mb="4">
                <Button w="222px" colorScheme="green" leftIcon={<AddIcon />}>
                    Create new automation
                </Button>
            </Box>
            {pipelines.map((pipeline) => (
                <ProjectWorkflowAutomationsListItem key={pipeline._id} {...pipeline} />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsList;
