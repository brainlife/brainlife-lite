import useCreatePlayground from '@/hooks/useCreatePlayground';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text, useToast } from '@chakra-ui/react';
import ProjectWorkflowPlaygroundListItem from '@/features/ProjectWorkflowProcessing/components/ProjectWorkflowAutomationsListItem';
import { IProjectPipeline } from '@models/Pipeline.model';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProjectWorkflowPlaygroundList() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);

    const { mutate, isPending } = useCreatePlayground(projectId);
    const toast = useToast();

    const handleCreatePipeline = () => {
        mutate(undefined, {
            onSuccess: () => {
                toast({
                    status: 'success',
                    title: 'Playground created',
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

    const playgrounds = useMemo(() => {
        if (!data?.pipelines?.playgroundConfig?.playgrounds) return [];
        return data.pipelines.playgroundConfig.playgrounds;
    }, [data?.pipelines?.playgroundConfig?.playgrounds]);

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
            <Box display="flex" justifyContent="space-between" alignItems="center" my="4">
                <Text color="muted" fontSize="sm" maxW="70%">
                    Use playgrounds to test out apps on data, see app outputs, and debug your pipeline.
                    <br />
                    When you're ready, turn the playground into a pipeline.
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
            {playgrounds.length === 0 && (
                <Text color="warning" my="4" fontSize="sm">
                    You have no playgrounds. Click the button on the top right to get started.
                </Text>
            )}
            {playgrounds.map((playground) => (
                <ProjectWorkflowPlaygroundListItem
                    key={playground._id}
                    pipeline={data?.pipelines as IProjectPipeline}
                    playground={playground}
                />
            ))}
        </Box>
    );
}

export default ProjectWorkflowPlaygroundList;
