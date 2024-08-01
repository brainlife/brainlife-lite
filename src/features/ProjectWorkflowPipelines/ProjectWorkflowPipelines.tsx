import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, Text, useToast } from '@chakra-ui/react';
import ProjectWorkflowAutomationsListManual from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListManual';
import { Link, useParams } from 'react-router-dom';
import ProjectWorkflowAutomationsListAutomatic from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListAutomatic';
import ProjectWorkflowPipelinesSkeleton from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowPipelinesSkeleton';
import useCreatePipelineGroup from '@/hooks/useCreatePipelineGroup';

function ProjectWorkflowPipelines() {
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

    if (isLoading) {
        return <ProjectWorkflowPipelinesSkeleton />;
    }

    return (
        <Box mb="12">
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        {data?.name}
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow`}>
                        Workflow
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">Pipelines</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="start">
                <Heading color="primary" size="md">
                    Pipelines
                </Heading>
                <Button
                    isLoading={isPending}
                    leftIcon={<AddIcon />}
                    w="200px"
                    colorScheme="primary"
                    onClick={handleCreatePipeline}
                >
                    New Pipeline
                </Button>
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Playground
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>not automatic</b>. You need to manually add apps and data to these pipelines
                    to get them to process your project data. These pipelines can be converted into automatic pipelines.
                </Text>
            </Box>
            <Box>
                <ProjectWorkflowAutomationsListManual />
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Automatic Pipelines
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>automatic</b>. They will automatically continue to process project data until
                    there is nothing left to process when active.
                </Text>
            </Box>
            <ProjectWorkflowAutomationsListAutomatic />
        </Box>
    );
}

export default ProjectWorkflowPipelines;
