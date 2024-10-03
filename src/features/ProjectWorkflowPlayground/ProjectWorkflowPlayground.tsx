import Breadcrumbs from '@/components/Breadcrumbs';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text } from '@chakra-ui/react';
import { FileCog } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddAppModal from './components/AddAppModal';
import AddDataModal from './components/AddDataModal';
import ExportToPipelineModal from './components/ExportToPipelineModal';
import useGetInstanceAndTasksFromId from './hooks/useGetInstanceAndTasksById';
import useTasksPolling from './hooks/useTasksPolling';
import Flowchart from '@/components/Flowchart/Flowchart';
import { useCreateGraphFromState, useClearStore } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetInstancesTasksObj,
    useSetDatatypes,
    useSetPlayground,
    useSetProjectDatasets,
} from '@/components/Flowchart/store/Flowchart.store.setters';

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
    const { data: taskInstanceObj, isLoading, isError } = useGetInstanceAndTasksFromId(playground?.instanceId);
    const { data: datatypes, isLoading: getAllDatatypesIsLoading } = useGetAllDatatypes();

    const setTaskInstanceObjs = useSetInstancesTasksObj();
    const createGraphFromState = useCreateGraphFromState();
    const setDatatypes = useSetDatatypes();
    const setPlayground = useSetPlayground();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetForProject(projectId, undefined);
    useEffect(() => {
        if (!taskInstanceObj || !datatypes) return;
        if (playground) setPlayground(playground);
        setTaskInstanceObjs([{ ...taskInstanceObj }]);
        setDatatypes(datatypes);
        createGraphFromState();
    }, [
        taskInstanceObj,
        setTaskInstanceObjs,
        createGraphFromState,
        datatypes,
        setDatatypes,
        setPlayground,
        playground,
    ]);

    const clearStore = useClearStore();
    useEffect(() => {
        return () => {
            console.log('clear');
            clearStore();
        };
    }, [clearStore]);

    const setPlaygroundDatasets = useSetProjectDatasets();
    useEffect(() => {
        setPlaygroundDatasets(datasets?.datasets || []);
    }, [datasets, setPlaygroundDatasets]);

    const pollingData = useTasksPolling(playground?.instanceId);
    useEffect(() => {
        if (pollingData.length === 0) return;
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb="4">
                <Breadcrumbs
                    breadcrumbItems={[
                        { name: 'Projects', path: '/projects' },
                        { name: project?.name, path: `/projects/${projectId}` },
                        { name: 'Workflow', path: `/projects/${projectId}/workflow` },
                        { name: 'Processing', path: `/projects/${projectId}/workflow/processing` },
                        { name: playground?.name },
                    ]}
                />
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
                        Make into pipeline (experimental)
                    </Button>
                </Box>
            </Box>
            <Box height="calc(100vh - 56px - 40px)" border="2px solid" borderColor="gray.300">
                <Flowchart playground={playground} />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPlayground;
