import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Skeleton, Text } from '@chakra-ui/react';
import { FileCog } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import useGetInstancesAndTasksFromGroupId from '../ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import AddAppModal from './components/AddAppModal';
import AddDataModal from './components/AddDataModal';
import ExportToPipelineModal from './components/ExportToPipelineModal';
import Flowchart from './components/Flowchart';
import './ProjectWorkflowPlayground.styles.css';
import {
    useClearStore,
    useCreateGraphFromState,
    useSetDatatypes,
    useSetInstanceTasksObj,
    useSetProjectDatasets,
} from './store/Playground.store';
import useTasksPolling from './hooks/useTasksPolling';

function ProjectWorkflowPlayground() {
    const { playgroundId, projectId } = useParams<{ playgroundId: string; projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);
    const [exportToPipelineModalIsOpen, setExportToPipelineModalIsOpen] = useState(false);

    const playground = useMemo(() => {
        if (!playgroundId) return;
        return (project?.pipelines?.playgroundConfig?.playgrounds || []).find(
            (playground) => playground._id === playgroundId
        );
    }, [project?.pipelines?.playgroundConfig?.playgrounds, playgroundId]);
    const {
        data: taskInstanceObj,
        isLoading,
        isError,
    } = useGetInstancesAndTasksFromGroupId(project?.group_id, 'playground');
    const { data: datatypes, isLoading: getAllDatatypesIsLoading } = useGetAllDatatypes();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetForProject(projectId, undefined);

    const setTaskInstanceObjs = useSetInstanceTasksObj();
    const setPlaygroundDatasets = useSetProjectDatasets();
    const createGraphFromState = useCreateGraphFromState();
    const setDatatypes = useSetDatatypes();
    const clearStore = useClearStore();
    useEffect(() => {
        if (!taskInstanceObj || !datasets || !datatypes) return;
        clearStore();
        setTaskInstanceObjs([...taskInstanceObj]);
        setDatatypes(datatypes);
        setPlaygroundDatasets(datasets.datasets || []);
        createGraphFromState();
    }, [
        taskInstanceObj,
        setTaskInstanceObjs,
        datasets,
        setPlaygroundDatasets,
        createGraphFromState,
        clearStore,
        datatypes,
        setDatatypes,
    ]);

    const pollingData = useTasksPolling(project?.group_id);
    useEffect(() => {
        // console.log('polling!');
        setTaskInstanceObjs(pollingData);
    }, [pollingData, setTaskInstanceObjs]);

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

    if (getProjectIsLoading || isLoading || getDatasetsIsLoading || getAllDatatypesIsLoading) {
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
                        colorScheme="primary"
                        onClick={() => setAddDataModalIsOpen(true)}
                    >
                        Data
                    </Button>
                    <AddAppModal isOpen={addAppModalIsOpen} onClose={handleCloseModal} />
                    <Button
                        onClick={() => setAddAppModalIsOpen(true)}
                        leftIcon={<AddIcon />}
                        size="sm"
                        colorScheme="primary"
                        ml="1"
                    >
                        App
                    </Button>
                    {/* <Button
                        onClick={() => setAddAppModalIsOpen(true)}
                        leftIcon={<AddIcon />}
                        size="sm"
                        colorScheme="purple"
                        ml="1"
                    >
                        Group
                    </Button> */}
                    {exportToPipelineModalIsOpen && (
                        // we only want the code to execute in ExportToPipelineModal if the modal is open so we
                        // prevent it from rendering unless the modal is open
                        <ExportToPipelineModal
                            playground={playground}
                            isOpen={exportToPipelineModalIsOpen}
                            handleClose={() => setExportToPipelineModalIsOpen(false)}
                        />
                    )}
                    <Button
                        onClick={() => setExportToPipelineModalIsOpen(true)}
                        colorScheme="secondary"
                        ml="1"
                        size="sm"
                        leftIcon={<FileCog />}
                    >
                        Export to pipeline
                    </Button>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 40px)">
                <Flowchart playground={playground} />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPlayground;
