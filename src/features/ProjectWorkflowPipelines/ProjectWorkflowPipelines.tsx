import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationsList from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationsList';
import { Link, useParams } from 'react-router-dom';

function ProjectWorkflowPipelines() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);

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
            <Box display="flex" p="3" bgColor="primary.50" mb="2">
                <Heading size="sm" color="muted">
                    Draft Pipelines
                </Heading>
            </Box>
            <ProjectWorkflowAutomationsList />
            <Box display="flex" p="3" bgColor="primary.50">
                <Heading size="sm" color="muted">
                    Published Pipelines
                </Heading>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowPipelines;
