import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetPlayground,
    useSetProjectDatasets,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IProjectPipeline } from '@/models/Pipeline.model';
import { Box, Button, Card, CardContent, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon, Shapes } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddAppModal from './AddAppModal';
import AddDataModal from './AddDataModal';
import EditPlaygroundName from './EditPlaygroundName';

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
        data: instanceTasks,
        isLoading,
        isError,
    } = useQuery(instanceTasksCompositeQueries.instance.allTasks(playground?.instanceId));
    const { data: datatypes, isLoading: getAllDatatypesIsLoading } = useQuery(datatypeQueries.list());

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
        if (!instanceTasks || !instanceTasks.instance || !instanceTasks.tasks || !datatypes) return;
        if (playground) setPlayground(playground);
        setTaskInstanceObjs({ instance: instanceTasks.instance, tasks: instanceTasks.tasks });
        setDatatypes(datatypes);
        createGraphFromState(new URLSearchParams());
    }, [instanceTasks, setTaskInstanceObjs, createGraphFromState, datatypes, setDatatypes, setPlayground, playground]);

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

    const handleCloseModal = useCallback(() => {
        setAddAppModalIsOpen(false);
    }, []);

    if (getProjectIsError) {
        return (
            <Box>
                <Typography color="error">There was an error</Typography>
            </Box>
        );
    }

    if (getProjectIsLoading || isLoading || getDatasetsIsLoading || getAllDatatypesIsLoading) {
        return <Skeleton sx={{ transform: 'none', transformOrigin: '0 0' }} height="calc(100vh - 200px)" />;
    }

    if (!playground || isError || getDatasetsIsError) {
        return (
            <Box>
                <Typography color="warning">No playground exists with this ID</Typography>
            </Box>
        );
    }

    return (
        <Card sx={{ borderTop: '4px solid', borderColor: 'primary.light' }}>
            <CardContent>
                <ReactFlowProvider>
                    <Box height="calc(100vh - 240px)">
                        <Flowchart>
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                }}
                            >
                                <Shapes size={30} />
                            </Box>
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
                                    sx={{
                                        zIndex: 5,
                                        width: '80px',
                                        marginBottom: '0.5rem',
                                    }}
                                    disableElevation
                                    variant="contained"
                                    size="small"
                                    onClick={() => setAddDataModalIsOpen(true)}
                                >
                                    <PlusIcon style={{ marginRight: '4px' }} />
                                    Data
                                </Button>
                                <AddAppModal isOpen={addAppModalIsOpen} onClose={handleCloseModal} />
                                <Button
                                    onClick={() => setAddAppModalIsOpen(true)}
                                    size="small"
                                    variant="contained"
                                    disableElevation
                                    sx={{
                                        zIndex: 5,
                                        width: '80px',
                                        marginBottom: '0.5rem',
                                    }}
                                >
                                    <PlusIcon style={{ marginRight: '4px' }} />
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
            </CardContent>
        </Card>
    );
}

export default ProjectProcessingPlayground;
