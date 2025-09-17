import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetPlayground,
    useSetProjectDatasets,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import EditPlaygroundName from './EditPlaygroundName';
import AddAppModal from '../../ProjectPlayground/components/AddAppModal';
import AddDataModal from '../../ProjectPlayground/components/AddDataModal';
import useTasksPolling from '../hooks/useTasksPolling';

function ProjectProcessingPlayground() {
    const { playgroundId, projectId } = useParams<{ playgroundId: string; projectId: string }>();
    const {
        data: project,
        isLoading: getProjectIsLoading,
        isError: getProjectIsError,
    } = useQuery(projectQueries.detail(projectId));
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);
    // const [exportToPipelineModalIsOpen, setExportToPipelineModalIsOpen] = useState(false);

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
    } = useQuery(instanceTasksCompositeQueries.instance.id(playground?.instanceId));
    const { data: datatypes, isLoading: getAllDatatypesIsLoading } = useGetAllDatatypes();

    const setTaskInstanceObjs = useSetInstancesTasksObj();
    const createGraphFromState = useCreateGraphFromState();
    const setDatatypes = useSetDatatypes();
    const setPlayground = useSetPlayground();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useQuery(datasetQueries.project.id(projectId, undefined));
    useEffect(() => {
        if (!taskInstanceObj || !taskInstanceObj.instance || !taskInstanceObj.tasks || !datatypes) return;
        if (playground) setPlayground(playground);
        setTaskInstanceObjs([{ instance: taskInstanceObj.instance, tasks: taskInstanceObj.tasks }]);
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
        return <Skeleton height="calc(100vh - 178px)" />;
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
            <Box height="calc(100vh - 178px)" mb={8} bgColor="gray.50">
                <Flowchart mode="playground">
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            position: 'absolute',
                            right: 0,
                            padding: '0.5rem',
                            alignItems: 'flex-end',
                        }}
                    >
                        <Box sx={{ width: '350px', marginBottom: '0.5rem' }}>
                            <EditPlaygroundName
                                playground={playground}
                                pipeline={project?.pipelines as IProjectPipeline}
                            />
                        </Box>
                        <AddDataModal
                            instanceId={playground.instanceId || ''}
                            isOpen={addDataModalIsOpen}
                            onClose={() => setAddDataModalIsOpen(false)}
                        />
                        <Button
                            zIndex={5}
                            leftIcon={<AddIcon />}
                            size="sm"
                            w="80px"
                            marginBottom="0.5rem"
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
                            // top="3rem"
                            zIndex={5}
                            w="80px"
                            colorScheme="primary"
                        >
                            App
                        </Button>
                        {/* {exportToPipelineModalIsOpen && (
                            // we only want the code to execute in ExportToPipelineModal if the modal is open so we
                            // prevent it from rendering unless the modal is open
                            <ExportToPipelineModal
                                playground={playground}
                                isOpen={exportToPipelineModalIsOpen}
                                handleClose={() => setExportToPipelineModalIsOpen(false)}
                            />
                        )} */}
                        {/* <Badge>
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
                        </Badge> */}
                    </Box>
                </Flowchart>
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectProcessingPlayground;
