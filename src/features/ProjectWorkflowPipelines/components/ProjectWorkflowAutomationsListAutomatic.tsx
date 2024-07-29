import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListItem';
import { IProjectPipeline } from '@models/Pipeline.model';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProjectWorkflowAutomationsListAutomatic() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);

    const automaticPipelines = useMemo(() => {
        if (!data?.pipelines?.items) return [];
        return data.pipelines.items.filter((group) => !group.isDraft);
    }, [data?.pipelines?.items]);

    if (isLoading) {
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
            {automaticPipelines.length === 0 && (
                <Text color="warning" my="4" fontSize="sm">
                    You have no automatic pipelines. Create a draft pipeline (or automate an existing one).
                </Text>
            )}
            {automaticPipelines.map((group) => (
                <ProjectWorkflowAutomationsListItem
                    key={group.id}
                    pipeline={data?.pipelines as IProjectPipeline}
                    pipelineGroup={group}
                />
            ))}
        </Box>
    );
}

export default ProjectWorkflowAutomationsListAutomatic;
