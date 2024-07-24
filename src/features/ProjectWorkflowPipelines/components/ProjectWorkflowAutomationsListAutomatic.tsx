import { Box, Skeleton } from '@chakra-ui/react';
import useGetPipelinesByProjectId from '@hooks/useGetPipelinesByProjectId';
import { useParams } from 'react-router-dom';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListItem';

function ProjectWorkflowAutomationsListAutomatic() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetPipelinesByProjectId(projectId);

    if (!data || isLoading) {
        return (
            <Box>
                <Skeleton mb="4" h="80px" />
                <Skeleton mb="4" h="80px" />
                <Skeleton h="80px" />
            </Box>
        );
    }

    return (
        <Box>
            {(data?.items || []).map((group) => (
                <ProjectWorkflowAutomationsListItem key={group.id} pipeline={data} pipelineGroup={group} />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsListAutomatic;
