import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetProjectDatasets,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceQueries } from '@/hooks/instanceQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { Box, Button, Card, CardContent, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PlusIcon, Shapes } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddAppModal from './AddAppModal';
import AddDataModal from './AddDataModal';

function ProjectProcessingPlayground() {
    const { processId, projectId } = useParams<{ processId: string; projectId: string }>();
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);

    const {
        data: instance,
        isLoading: instanceIsLoading,
        isError: instanceIsError,
    } = useQuery(instanceQueries.byId(processId));
    const {
        data: tasks,
        isLoading: tasksIsLoading,
        isError: tasksIsError,
    } = useQuery(taskQueries.byInstanceId.allTasks(processId));
    const isLoading = instanceIsLoading || tasksIsLoading;
    const isError = instanceIsError || tasksIsError;
    const { data: datatypes, isLoading: getAllDatatypesIsLoading } = useQuery(datatypeQueries.list());

    const setTaskInstanceObjs = useSetInstancesTasksObj();
    const createGraphFromState = useCreateGraphFromState();
    const setDatatypes = useSetDatatypes();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useQuery(datasetQueries.project.id(projectId, undefined));
    useEffect(() => {
        if (!instance || !tasks || !datatypes) return;
        setTaskInstanceObjs({ instance, tasks });
        setDatatypes(datatypes);
        createGraphFromState(new URLSearchParams());
    }, [instance, tasks, setTaskInstanceObjs, createGraphFromState, datatypes, setDatatypes]);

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

    if (isLoading || getDatasetsIsLoading || getAllDatatypesIsLoading) {
        return <Skeleton sx={{ transform: 'none', transformOrigin: '0 0' }} height="calc(100vh - 200px)" />;
    }

    if (!instance || isError || getDatasetsIsError) {
        return (
            <Box>
                <Typography color="warning">No process exists with this ID</Typography>
            </Box>
        );
    }

    const processName = instance.name || instance.desc || 'Process';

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
                                    <Typography variant="subtitle1" fontWeight="medium">
                                        {processName}
                                    </Typography>
                                </Box>
                                <AddDataModal
                                    instanceId={instance._id || ''}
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
                            </Box>
                        </Flowchart>
                    </Box>
                </ReactFlowProvider>
            </CardContent>
        </Card>
    );
}

export default ProjectProcessingPlayground;
