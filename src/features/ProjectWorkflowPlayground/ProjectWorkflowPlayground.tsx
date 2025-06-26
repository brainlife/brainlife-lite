import BreadcrumbsChakra from '@/components/BreadcrumbsChakra';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Badge, Box, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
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
            <BreadcrumbsChakra
                mb="4"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: project?.name, path: `/projects/${projectId}` },
                    { name: 'Workflow', path: `/projects/${projectId}/workflow` },
                    { name: 'Processing', path: `/projects/${projectId}/workflow/processing` },
                    { name: playground?.name },
                ]}
            />
            <Box height="calc(100vh - 56px - 30px)" border="2px solid" borderColor="gray.300">
                <Flowchart mode="playground">
                    <Box ml="4" mt="4" position="absolute">
                        <Heading size="md">Playground: {playground?.name}</Heading>
                    </Box>
                    <Box>
                        <AddDataModal
                            instanceId={playground.instanceId || ''}
                            isOpen={addDataModalIsOpen}
                            onClose={() => setAddDataModalIsOpen(false)}
                        />
                        <Button
                            position="absolute"
                            right="2"
                            top="0.5rem"
                            zIndex={5}
                            leftIcon={<AddIcon />}
                            size="sm"
                            w="80px"
                            colorScheme="primary"
                            onClick={() => setAddDataModalIsOpen(true)}
                        >
                            Data
                        </Button>
                        <AddAppModal isOpen={addAppModalIsOpen} onClose={handleCloseModal} />
                        <Button
                            position="absolute"
                            onClick={() => setAddAppModalIsOpen(true)}
                            leftIcon={<AddIcon />}
                            size="sm"
                            top="3rem"
                            zIndex={5}
                            right="2"
                            w="80px"
                            colorScheme="primary"
                        >
                            App
                        </Button>
                        {exportToPipelineModalIsOpen && (
                            // we only want the code to execute in ExportToPipelineModal if the modal is open so we
                            // prevent it from rendering unless the modal is open
                            <ExportToPipelineModal
                                playground={playground}
                                isOpen={exportToPipelineModalIsOpen}
                                handleClose={() => setExportToPipelineModalIsOpen(false)}
                            />
                        )}
                        <Badge>
                            <Button
                                onClick={() => setExportToPipelineModalIsOpen(true)}
                                colorScheme="secondary"
                                position="absolute"
                                top="6.2rem"
                                zIndex={5}
                                right="2"
                                w="160px"
                                size="sm"
                                display="flex"
                                leftIcon={<FileCog />}
                            >
                                Generate Pipeline
                                <Box
                                    position="absolute"
                                    top="-12px"
                                    zIndex={99}
                                    fontSize="10px"
                                    bgColor="secondary.700"
                                    padding="1"
                                    borderRadius="4px"
                                    right={0}
                                >
                                    experimental
                                </Box>
                            </Button>
                        </Badge>
                    </Box>
                </Flowchart>
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPlayground;
