import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationsListManual from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListManual';
import { Link, useParams } from 'react-router-dom';
import ProjectWorkflowAutomationsListAutomatic from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsListAutomatic';
import ProjectWorkflowPipelinesSkeleton from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowPipelinesSkeleton';

function ProjectWorkflowPipelines() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetProjectById(projectId);

    if (isLoading) {
        return <ProjectWorkflowPipelinesSkeleton />;
    }

    return (
        <Box>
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
                <Button leftIcon={<AddIcon />} w="200px" colorScheme="primary">
                    New Pipeline
                </Button>
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Playground
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>not automatic</b>. You need to manually add apps and data to these pipelines
                    to get them to process your project data.
                </Text>
                <Text color="muted" fontSize="sm">
                    These pipelines can be converted into automatic pipelines.
                </Text>
            </Box>
            <Box mb="4">
                <ProjectWorkflowAutomationsListManual />
            </Box>
            <Box display="flex" p="3" bgColor="primary.50" flexDirection="column">
                <Heading size="sm" color="primary.500" mb="1">
                    Automatic Pipelines
                </Heading>
                <Text color="muted" fontSize="sm">
                    These pipelines are <b>automatic</b>. When they are set to <b>active</b>, they will automatically
                    continue to process project data until there is nothing left to process.
                </Text>
            </Box>
            <ProjectWorkflowAutomationsListAutomatic />
        </Box>
    );
}

export default ProjectWorkflowPipelines;
