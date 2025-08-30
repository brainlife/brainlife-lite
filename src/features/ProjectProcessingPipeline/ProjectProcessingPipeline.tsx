import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetProjectDatasets,
    useSetRules,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import { Box, Button, Skeleton, Text } from '@chakra-ui/react';
import { Typography } from '@mui/material';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddRuleModal from './components/AddRuleModal';
import useGetInstancesAndTasksFromGroupId from './hooks/useGetInstancesAndTasksFromGroupId';
import { LOCAL_STORAGE_KEY_PREFIX_PROCESSES } from '../ProjectProcesses/hooks/useProcessesTableState';

function ProjectProcessingPipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading, isError: getRulesIsError } = useGetRulesForProject(projectId);
    const {
        data: instancesTasks,
        isLoading,
        isError,
    } = useGetInstancesAndTasksFromGroupId(project?.group_id, 'pipeline');
    const { data: datatypes, isLoading: getDatatypesIsLoading } = useGetAllDatatypes();
    const navigate = useNavigate();

    const [addRuleModalIsOpen, setAddRuleModalIsOpen] = useState(false);

    const setTaskInstanceObjs = useSetInstancesTasksObj();
    const createGraphFromState = useCreateGraphFromState();
    const setRules = useSetRules();
    const setDatatypes = useSetDatatypes();
    useEffect(() => {
        if (!instancesTasks || !rules || !datatypes) return;
        setTaskInstanceObjs([...instancesTasks]);
        setDatatypes(datatypes);
        setRules(rules);
        createGraphFromState();
    }, [instancesTasks, createGraphFromState, setTaskInstanceObjs, rules, setRules, setDatatypes, datatypes]);

    const clearStore = useClearStore();
    useEffect(() => {
        return () => {
            clearStore();
        };
    }, [clearStore]);

    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetsForProject(projectId, undefined);
    const setProjectDatasets = useSetProjectDatasets();
    useEffect(() => {
        setProjectDatasets(datasets?.datasets || []);
    }, [datasets, setProjectDatasets]);

    if (isLoading || getRulesIsLoading || getDatasetsIsLoading || getDatatypesIsLoading) {
        return <Skeleton height="calc(100vh - 40px)" w="100%" />;
    }

    if (isError || getRulesIsError || getDatasetsIsError) {
        return (
            <Text color="error" fontSize="sm">
                There was an error loading the pipeline
            </Text>
        );
    }

    return (
        <ReactFlowProvider>
            <Box display="flex" flexDirection="row">
                <Box height="calc(100vh - 140px)" width="100%" bgColor="gray.50">
                    <Flowchart mode="pipeline">
                        <Typography style={{ fontWeight: 'bold' }} position="absolute" top="8px" left="8px">
                            Processing Pipeline
                        </Typography>
                        <Box
                            position="absolute"
                            top="0.5rem"
                            right="1rem"
                            display="flex"
                            flexDirection="column"
                            width="140px"
                        >
                            <AddRuleModal isOpen={addRuleModalIsOpen} onClose={() => setAddRuleModalIsOpen(false)} />
                            <Button
                                zIndex={5}
                                mb={4}
                                colorScheme="primary"
                                size="sm"
                                onClick={() => {
                                    localStorage.removeItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`);
                                    navigate(`/projects/${projectId}/processing/processes`);
                                }}
                            >
                                Manage processes
                            </Button>
                            <Button
                                zIndex={5}
                                mb={1}
                                size="sm"
                                colorScheme="orange"
                                onClick={() => setAddRuleModalIsOpen(true)}
                            >
                                Add Rule
                            </Button>
                            <Button zIndex={5} mb={1} size="sm" colorScheme="orange" isDisabled>
                                Add Playground
                            </Button>
                            <Button isDisabled zIndex={5} size="sm">
                                <Search style={{ marginRight: '4px' }} />
                                Find Rule
                            </Button>
                        </Box>
                    </Flowchart>
                </Box>
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectProcessingPipeline;
