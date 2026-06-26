import Flowchart from '@/components/Flowchart/Flowchart';
import { useClearStore, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useSetDatatypes,
    useSetProjectDatasets,
    useSetRules,
} from '@/components/Flowchart/store/Flowchart.store.setters';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { datasetQueries } from '@/hooks/datasetQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { Box, Button, Card, CardContent, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import AddRuleModal from './AddRuleModal';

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
    const { data: datatypes, isLoading: getDatatypesIsLoading } = useQuery(datatypeQueries.list());

    const [addRuleModalIsOpen, setAddRuleModalIsOpen] = useState(false);

    const createGraphFromState = useCreateGraphFromState();
    const [searchParams] = useSearchParams();
    const setRules = useSetRules();
    const setDatatypes = useSetDatatypes();
    const {
        data: datasets,
        isLoading: getDatasetsIsLoading,
        isError: getDatasetsIsError,
    } = useQuery(datasetQueries.project.id(projectId, undefined));
    const setProjectDatasets = useSetProjectDatasets();

    useEffect(() => {
        if (!instancesTasks || !rules || !datatypes || !datasets?.datasets) return;
        setDatatypes(datatypes);
        setProjectDatasets(datasets.datasets);
        setRules(rules);
        createGraphFromState(searchParams);
    }, [
        instancesTasks,
        createGraphFromState,
        rules,
        setRules,
        setDatatypes,
        datatypes,
        datasets,
        setProjectDatasets,
        searchParams,
    ]);

    const clearStore = useClearStore();
    useEffect(() => {
        return () => {
            clearStore();
        };
    }, [clearStore]);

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
            <Box sx={{ padding: '0.75rem 0', display: 'flex', justifyContent: 'flex-end' }}>
                <AddRuleModal isOpen={addRuleModalIsOpen} onClose={() => setAddRuleModalIsOpen(false)} />
                <Button size="small" variant="contained" onClick={() => setAddRuleModalIsOpen(true)} disableElevation>
                    <Plus style={{ marginRight: '4px' }} />
                    Add Automation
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
                        <Box sx={{ height: 'calc(100vh - 240px)', width: '100%' }}>
                            <Flowchart>
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                    }}
                                >
                                    <Bot size={30} />
                                </Box>
                                {/* <Button zIndex={5} mb={1} size="sm" colorScheme="orange" isDisabled>
                                        Add Playground
                                    </Button>
                                    <Button isDisabled zIndex={5} size="sm">
                                        <Search style={{ marginRight: '4px' }} />
                                        Find Automation
                                    </Button> */}
                            </Flowchart>
                        </Box>
                    </ReactFlowProvider>
                </CardContent>
            </Card>
        </Box>
    );
}

export default ProjectProcessingPipeline;
