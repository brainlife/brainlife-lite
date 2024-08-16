import useCreatePipelineGroup from '@/hooks/useCreatePipelineGroup';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text, useToast } from '@chakra-ui/react';
import ProjectWorkflowAutomationsListItem from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListItem';
import { IProjectPipeline } from '@models/Pipeline.model';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProjectWorkflowPlaygroundList() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);

    const { mutate, isPending } = useCreatePipelineGroup(projectId);
    const toast = useToast();

    const handleCreatePipeline = () => {
        mutate(undefined, {
            onSuccess: () => {
                toast({
                    status: 'success',
                    title: 'Pipeline created',
                    position: 'top-right',
                    isClosable: true,
                });
            },
            onError: (err) => {
                toast({
                    status: 'error',
                    title: 'There was an error',
                    position: 'top-right',
                    isClosable: true,
                });
                console.error(err);
            },
        });
    };

    const manualPipelines = useMemo(() => {
        if (!data?.pipelines?.items) return [];
        return data?.pipelines?.items.filter((group) => group.isDraft);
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb="4">
                <Text color="muted" fontSize="sm">
                    Use playgrounds to test out apps on data, see app outputs, and debug your pipeline. When you're
                    ready, turn the playground into a pipeline.
                </Text>
                <Button
                    colorScheme="primary"
                    isLoading={isPending}
                    onClick={handleCreatePipeline}
                    leftIcon={<AddIcon />}
                    size="md"
                >
                    New playground
                </Button>
            </Box>
            {manualPipelines.length === 0 && (
                <Text color="warning" my="4" fontSize="sm">
                    You have no playground pipelines. Click the button on the top right to get started.
                </Text>
            )}
            {manualPipelines.map((group) => (
                <ProjectWorkflowAutomationsListItem
                    key={group.id}
                    pipeline={data?.pipelines as IProjectPipeline}
                    pipelineGroup={group}
                />
            ))}
        </Box>
    );
}

export default ProjectWorkflowPlaygroundList;
