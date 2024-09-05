import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import PipelineFlowchart from './components/PipelineFlowchart';
import { useEffect } from 'react';
import useGetInstancesAndTasksFromGroupId from './hooks/useGetInstancesAndTasksFromGroupId';
import {
    usePaintFlowchartNodesAndEdges,
    useSetDatatypes,
    useSetInstanceTasksObj,
    useSetProjectDatasets,
    useSetRules,
} from '../ProjectWorkflowPlayground/store/Playground.store';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';

function ProjectWorkflowPipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useGetProjectById(projectId);
    const { data: rules, isLoading: getRulesIsLoading, isError: getRulesIsError } = useGetRulesForProject(projectId);
    const { data: instancesTasks, isLoading, isError } = useGetInstancesAndTasksFromGroupId(project?.group_id);
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useGetDatasetForProject(projectId, undefined);
    const { data: datatypes, isLoading: getDatatypesIsLoading } = useGetAllDatatypes();
    const setProjectDatasets = useSetProjectDatasets();
    const setTaskInstanceObjs = useSetInstanceTasksObj();
    const paintFlowchartNodesAndEdges = usePaintFlowchartNodesAndEdges();
    const setRules = useSetRules();
    const setDatatypes = useSetDatatypes();
    useEffect(() => {
        if (!instancesTasks || !rules || !datasets || !datatypes) return;
        setTaskInstanceObjs(instancesTasks);
        setDatatypes(datatypes);
        setRules(rules.rules);
        setProjectDatasets(datasets.datasets || []);
        paintFlowchartNodesAndEdges();
    }, [
        instancesTasks,
        paintFlowchartNodesAndEdges,
        setTaskInstanceObjs,
        rules,
        setRules,
        datasets,
        setProjectDatasets,
        setDatatypes,
        datatypes,
    ]);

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
            <Box height="calc(100vh - 16px - 58px - 40px - 40px - 48px)">
                <PipelineFlowchart />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectWorkflowPipeline;
