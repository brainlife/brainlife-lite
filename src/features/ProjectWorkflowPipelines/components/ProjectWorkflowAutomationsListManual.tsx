import useGetPipelinesByProjectId from '@hooks/useGetPipelinesByProjectId';
import { Box, Skeleton } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { useMemo } from 'react';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListItem';

function ProjectWorkflowAutomationsListManual() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetPipelinesByProjectId(projectId);

    const manualPipelines = useMemo(() => {
        if (!data?.items) return [];
        return data.items.filter((group) => group.isDraft);
    }, [data?.items]);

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
            {manualPipelines.map((group) => (
                <ProjectWorkflowAutomationsListItem key={group.id} pipeline={data} pipelineGroup={group} />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsListManual;
