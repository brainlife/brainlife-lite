import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetProjectDatasets,
    useSetRules,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import { Box, IconButton, Skeleton, Text, Tooltip } from '@chakra-ui/react';
import { PlusCircle, Search } from 'lucide-react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import useGetInstancesAndTasksFromGroupId from './hooks/useGetInstancesAndTasksFromGroupId';

function ProjectWorkflowPipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading, isError: getRulesIsError } = useGetRulesForProject(projectId);
    const {
        data: instancesTasks,
        isLoading,
        isError,
    } = useGetInstancesAndTasksFromGroupId(project?.group_id, 'pipeline');
    const { data: datatypes, isLoading: getDatatypesIsLoading } = useGetAllDatatypes();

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
            console.log('clear');
            clearStore();
        };
    }, [clearStore]);

    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetForProject(projectId, undefined);
    const setProjectDatasets = useSetProjectDatasets();
    useEffect(() => {
        setProjectDatasets(datasets?.datasets || []);
    }, [datasets, setProjectDatasets]);

    if (isLoading || getRulesIsLoading || getDatasetsIsLoading || getDatatypesIsLoading) {
        return <Skeleton height="calc(100vh - 16px - 58px - 40px - 40px - 48px)" w="100%" />;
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
                <Box
                    height="calc(100vh - 180px)"
                    width="calc(100% - 80px)"
                    border="1px solid"
                    borderColor="gray.300"
                    borderTopLeftRadius="0px"
                    borderTopRightRadius="0px"
                >
                    <Flowchart />
                </Box>
                <Box width="80px" paddingX="10px" mt="2">
                    <Box
                        bgColor="gray.600"
                        p="10px"
                        display="flex"
                        justifyContent="start"
                        flexDirection="column"
                        h="200px"
                        borderRadius="4"
                    >
                        <Tooltip label="Add Rule" placement="right">
                            <IconButton mb="2" aria-label="Add Rule" colorScheme="primary">
                                <PlusCircle />
                            </IconButton>
                        </Tooltip>
                        <Tooltip label="Locate app" placement="right">
                            <IconButton aria-label="">
                                <Search />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPipeline;
