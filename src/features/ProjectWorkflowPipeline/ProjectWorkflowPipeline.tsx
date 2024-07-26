import useGetPipelinesByProjectId from '@hooks/useGetPipelinesByProjectId';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Skeleton, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationFlowchart from '@features/ProjectWorkflowPipeline/components/ProjectWorkflowAutomationFlowchart';
import { ArrowUpSquare, LayoutList } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useMemo } from 'react';

function ProjectWorkflowPipeline() {
    const { pipelineId, projectId } = useParams<{ pipelineId: string; projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const {
        data: pipeline,
        isLoading: getPipelineIsLoading,
        isError: getPipelineIsError,
    } = useGetPipelinesByProjectId(projectId);

    const pipelineGroup = useMemo(() => {
        if (!pipelineId) return;
        return (pipeline?.items || []).find((pipeline) => pipeline.id === pipelineId);
    }, [pipeline?.items, pipelineId]);

    if (getProjectIsError || getPipelineIsError) {
        return (
            <Box>
                <Text color="error">There was an error</Text>
            </Box>
        );
    }

    if (getProjectIsLoading || getPipelineIsLoading) {
        return <Skeleton height="calc(100vh - 56px)" />;
    }

    if (!pipelineGroup) {
        return (
            <Box>
                <Text color="warning">No pipeline exists for this ID</Text>
            </Box>
        );
    }

    return (
        <Box>
            <Box h="40px" display="flex" justifyContent="space-between">
                <Breadcrumb mb="4">
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to="/projects">
                            Projects
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                            {project?.name}
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow`}>
                            Workflow
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow/pipelines`}>
                            Pipelines
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <Text color="secondary">{pipelineGroup?.name || ''}</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
                <Box>
                    <Button leftIcon={<AddIcon />} size="sm" colorScheme="teal">
                        Data
                    </Button>
                    <Button leftIcon={<AddIcon />} size="sm" colorScheme="blue" ml="1">
                        App
                    </Button>
                    <Button colorScheme="orange" ml="1" size="sm" leftIcon={<ArrowUpSquare />}>
                        Publish Pipeline
                    </Button>
                    <Button ml="4" w="150px" size="sm" colorScheme="primary" leftIcon={<LayoutList />}>
                        Details View
                    </Button>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 40px)">
                <ProjectWorkflowAutomationFlowchart {...pipelineGroup} />
            </Box>
        </Box>
    );
}

export default ProjectWorkflowPipeline;
