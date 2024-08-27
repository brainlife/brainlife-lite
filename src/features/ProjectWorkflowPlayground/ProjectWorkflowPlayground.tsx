import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Skeleton, Text } from '@chakra-ui/react';
import ProjectWorkflowAutomationFlowchart from '@/features/ProjectWorkflowPlayground/components/ProjectWorkflowAutomationFlowchart';
import { FileCog } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddDataModal from './components/AddDataModal';
import useGetInstanceAndTasksFromId from './hooks/useGetInstanceAndTasksFromId';
import { useSetInstanceTasksObj, useSetProjectDatasets } from './store/Playground.store';
import AddAppModal from './components/AddAppModal';
import './ProjectWorkflowPlayground.styles.css';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';

function ProjectWorkflowPlayground() {
    const { playgroundId, projectId } = useParams<{ playgroundId: string; projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);

    const playground = useMemo(() => {
        if (!playgroundId) return;
        return (project?.pipelines?.playgroundConfig?.playgrounds || []).find(
            (playground) => playground._id === playgroundId
        );
    }, [project?.pipelines?.playgroundConfig?.playgrounds, playgroundId]);

    const { data: taskInstanceObj, isLoading, isError } = useGetInstanceAndTasksFromId(playground?.instanceId);
    const setTaskInstanceObjs = useSetInstanceTasksObj();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetForProject(projectId, undefined);
    const setPlaygroundDatasets = useSetProjectDatasets();

    useEffect(() => {
        if (!taskInstanceObj) return;
        setTaskInstanceObjs(taskInstanceObj);
    }, [taskInstanceObj, setTaskInstanceObjs]);

    useEffect(() => {
        if (!datasets) return;
        setPlaygroundDatasets(datasets.datasets || []);
    }, [datasets, setPlaygroundDatasets]);

    const handleCloseModal = useCallback(() => {
        setAddAppModalIsOpen(false);
    }, []);

    if (getProjectIsError) {
        return (
            <Box>
                <Text color="error">There was an error</Text>
            </Box>
        );
    }

    if (getProjectIsLoading || isLoading || getDatasetsIsLoading) {
        return <Skeleton height="calc(100vh - 56px)" />;
    }

    if (!playground || isError || getDatasetsIsError) {
        return (
            <Box>
                <Text color="warning">No playground exists with this ID</Text>
            </Box>
        );
    }

    return (
        <ReactFlowProvider>
            <Box h="40px" display="flex" justifyContent="space-between" mb="6">
                <Breadcrumb className="wrap-breadcrumb">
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
                        <Text color="secondary">{playground?.name || ''}</Text>
                    </BreadcrumbItem>
                </Breadcrumb>
                <Box display="flex" flexWrap="nowrap">
                    <AddDataModal
                        instanceId={playground.instanceId || ''}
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
                    <AddAppModal isOpen={addAppModalIsOpen} onClose={handleCloseModal} />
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
                <ProjectWorkflowAutomationFlowchart playground={playground} taskInstanceObj={taskInstanceObj} />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPlayground;
