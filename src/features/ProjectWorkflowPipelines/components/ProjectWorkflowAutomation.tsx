import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, IconButton, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationFlowchart from '@features/ProjectWorkflowPipelines/components/ProjectWorkflowAutomationFlowchart';
import useGetPipelineById from '@hooks/useGetPipelineById';
import { ArrowUpSquare, LayoutList, Network, PipetteIcon } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

function ProjectWorkflowAutomation() {
    const { pipelineId, projectId } = useParams<{ pipelineId: string; projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const pipeline = useGetPipelineById(pipelineId);

    if (!pipeline) {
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
                            {data?.name}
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
                        <Text color="secondary">{pipeline?.name}</Text>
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
                    {/* <Button ml="4" size="sm" colorScheme="primary" leftIcon={<Network />}> */}
                    <Button ml="4" w="150px" size="sm" colorScheme="primary" leftIcon={<LayoutList />}>
                        {/* Flowchart View */}
                        Details View
                    </Button>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 40px)">
                <ProjectWorkflowAutomationFlowchart pipeline={pipeline} />
            </Box>
        </Box>
    );
}

export default ProjectWorkflowAutomation;
