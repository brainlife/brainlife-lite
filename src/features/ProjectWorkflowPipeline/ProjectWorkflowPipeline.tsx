import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetProjectById from '@/hooks/useGetProjectById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import useGetInstancesAndTasksFromGroupId from './hooks/useGetInstancesAndTasksFromGroupId';
import Flowchart from '@/components/Flowchart/Flowchart';
import { useCreateGraphFromState, useClearStore } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetInstancesTasksObj,
    useSetRules,
    useSetDatatypes,
    useSetProjectDatasets,
} from '@/components/Flowchart/store/Flowchart.store.setters';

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
            <Box
                height="calc(100vh - 209px)"
                border="1px solid"
                borderColor="gray.300"
                borderTopLeftRadius="0px"
                borderTopRightRadius="0px"
            >
                <Flowchart />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPipeline;
