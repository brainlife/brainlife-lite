import { Box } from '@chakra-ui/react';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListItem';
import useGetPipelines from '@hooks/useGetPipelines';

function ProjectWorkflowAutomationsList() {
    const { pipelines } = useGetPipelines();
    return (
        <Box>
            {pipelines.map((pipeline) => (
                <ProjectWorkflowAutomationsListItem key={pipeline._id} {...pipeline} />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsList;
