import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetInstancesTasksObj,
    useSetProjectDatasets,
    useSetRules,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetAllDatatypes from '@/hooks/useGetAllDatatypes';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import { Plus } from 'lucide-react';
import { Box, Button, Card, CardContent, Skeleton, Typography } from '@mui/material';
import { ChakraProvider } from '@chakra-ui/react';
import theme from '@/theme';
import AddRuleModalMui from './AddRuleModalMui';

function ProjectProcessingPipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const {
        data: rules,
        isLoading: getRulesIsLoading,
        isError: getRulesIsError,
    } = useQuery(ruleQueries.projects.id(projectId));
    const {
        data: instancesTasks,
        isLoading,
        isError,
    } = useQuery(instanceTasksCompositeQueries.groupLegacy.filters(project?.group_id, 'pipeline'));
    const { data: datatypes, isLoading: getDatatypesIsLoading } = useGetAllDatatypes();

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
    } = useQuery(datasetQueries.project.id(projectId, undefined));
    const setProjectDatasets = useSetProjectDatasets();
    useEffect(() => {
        setProjectDatasets(datasets?.datasets || []);
    }, [datasets, setProjectDatasets]);

    if (isLoading || getRulesIsLoading || getDatasetsIsLoading || getDatatypesIsLoading) {
        return (
            <Skeleton
                sx={{ transformOrigin: '0 0', transform: 'none', height: 'calc(100vh - 140px)', width: '100%' }}
            />
        );
    }

    if (isError || getRulesIsError || getDatasetsIsError) {
        return (
            <Typography color="error" fontSize="sm">
                There was an error loading the pipeline
            </Typography>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{ padding: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                <AddRuleModalMui isOpen={addRuleModalIsOpen} onClose={() => setAddRuleModalIsOpen(false)} />
                <Button size="small" variant="contained" onClick={() => setAddRuleModalIsOpen(true)} disableElevation>
                    <Plus style={{ marginRight: '4px' }} />
                    Add Rule
                </Button>
            </Box>

            <Card
                sx={{
                    borderTop: '4px solid',
                    borderColor: 'primary.light',
                }}
            >
                <CardContent>
                    <ReactFlowProvider>
                        <Box sx={{ height: 'calc(100vh - 220px)', width: '100%' }}>
                            <ChakraProvider theme={theme}>
                                <Flowchart mode="pipeline">
                                    {/* <Button zIndex={5} mb={1} size="sm" colorScheme="orange" isDisabled>
                                        Add Playground
                                    </Button>
                                    <Button isDisabled zIndex={5} size="sm">
                                        <Search style={{ marginRight: '4px' }} />
                                        Find Rule
                                    </Button> */}
                                </Flowchart>
                            </ChakraProvider>
                        </Box>
                    </ReactFlowProvider>
                </CardContent>
            </Card>
        </Box>
    );
}

export default ProjectProcessingPipeline;
