import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Skeleton, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationFlowchart from '@/features/ProjectWorkflowPlayground/components/ProjectWorkflowAutomationFlowchart';
import { FileCog } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddDataModal from './components/AddDataModal';
import useGetInstanceAndTasksFromId from './hooks/useGetInstanceAndTasksFromId';
import { useSetInstanceTasksObj } from './store/Pipeline.store';
import AddAppModal from './components/AddAppModal';

function ProjectWorkflowPlayground() {
    const { playgroundId, projectId } = useParams<{ playgroundId: string; projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);

    const pipelineGroup = useMemo(() => {
        if (!playgroundId) return;
        return (project?.pipelines?.items || []).find((pipeline) => pipeline.id === playgroundId);
    }, [project?.pipelines?.items, playgroundId]);

    const pipelineInstance = (pipelineGroup?.instanceItems || [])[0];
    const { data: taskInstanceObj, isLoading, isError } = useGetInstanceAndTasksFromId(pipelineInstance?.instanceId);
    const setTaskInstanceObjs = useSetInstanceTasksObj();

    useEffect(() => {
        if (!taskInstanceObj) return;
        setTaskInstanceObjs(taskInstanceObj);
    }, [taskInstanceObj, setTaskInstanceObjs]);

    if (getProjectIsError) {
        return (
            <Box>
                <Text color="error">There was an error</Text>
            </Box>
        );
    }

    if (getProjectIsLoading || isLoading) {
        return <Skeleton height="calc(100vh - 56px)" />;
    }

    if (!pipelineGroup || isError) {
        return (
            <Box>
                <Text color="warning">No pipeline exists for this ID</Text>
            </Box>
        );
    }

    return (
        <ReactFlowProvider>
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
                        <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/workflow/processing`}>
                            Processing
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbItem>
                        <Text color="secondary">{pipelineGroup?.name || ''}</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
                <Box>
                    <AddDataModal
                        instanceId={pipelineInstance?.instanceId || ''}
                        isOpen={addDataModalIsOpen}
                        onClose={() => setAddDataModalIsOpen(false)}
                    />
                    <Button
                        leftIcon={<AddIcon />}
                        size="sm"
                        colorScheme="teal"
                        onClick={() => setAddDataModalIsOpen(true)}
                    >
                        Data
                    </Button>
                    <AddAppModal isOpen={addAppModalIsOpen} onClose={() => setAddAppModalIsOpen(false)} />
                    <Button
                        onClick={() => setAddAppModalIsOpen(true)}
                        leftIcon={<AddIcon />}
                        size="sm"
                        colorScheme="blue"
                        ml="1"
                    >
                        App
                    </Button>
                    <Button
                        onClick={() => setAddAppModalIsOpen(true)}
                        leftIcon={<AddIcon />}
                        size="sm"
                        colorScheme="purple"
                        ml="1"
                    >
                        Group
                    </Button>
                    <Button colorScheme="orange" ml="1" size="sm" leftIcon={<FileCog />}>
                        Export to pipeline
                    </Button>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 40px)">
                <ProjectWorkflowAutomationFlowchart pipelineGroup={pipelineGroup} taskInstanceObj={taskInstanceObj} />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPlayground;
