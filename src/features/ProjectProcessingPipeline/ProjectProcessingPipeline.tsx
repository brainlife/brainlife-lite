import { projectQueries } from '@/domains/project/projectQueries';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useUpdateProjectPipelines from '@/domains/rule/useUpdateProjectPipelines';
import { addAutomationGroup } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Edge, Node, ReactFlowProvider } from 'reactflow';
import AddRuleModal from './components/AddRuleModal';
import CreateAutomationGroupDialog from './components/CreateAutomationGroupDialog';
import PipelineAppNodeModal from './components/PipelineAppNodeModal';
import PipelineAutomationsList from './components/PipelineAutomationsList';
import PipelineFlowchart from './components/PipelineFlowchart';
import PipelineViewSettings from './components/PipelineViewSettings';
import usePipelineGraph from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import usePipelineViewSettings from '@/domains/pipeline/usePipelineViewSettings';
import type { IPipelineEdgeData } from '@/domains/pipeline/PipelineGraph.model';

function ProjectProcessingPipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { enqueueSnackbar } = useSnackbar();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const {
        data: rules,
        isLoading: getRulesIsLoading,
        isError: getRulesIsError,
    } = useQuery(ruleQueries.projects.id(projectId));
    const { mutate: updatePipelines, isPending: updatePipelinesIsPending } = useUpdateProjectPipelines();

    const { graphViewSettings, setGraphViewSettings } = usePipelineViewSettings();
    const { pipelineModal, closePipelineModal } = useProjectProcessingNavigation();

    const [addRuleModalIsOpen, setAddRuleModalIsOpen] = useState(false);
    const [createGroupDialogIsOpen, setCreateGroupDialogIsOpen] = useState(false);

    const { graph, layoutedNodes, layoutedEdges, toggleGroupExpanded } = usePipelineGraph(
        rules,
        project?.pipelines,
        graphViewSettings
    );

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge<IPipelineEdgeData>[]>([]);

    const containerRef = useRef<HTMLDivElement>(null);
    const [offsetTop, setOffsetTop] = useState(0);

    useEffect(() => {
        const updateOffset = () => {
            if (containerRef.current) {
                setOffsetTop(containerRef.current.getBoundingClientRect().top);
            }
        };
        updateOffset();
        window.addEventListener('resize', updateOffset);
        return () => window.removeEventListener('resize', updateOffset);
    }, [getRulesIsLoading, getRulesIsError]);

    useEffect(() => {
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- React Flow controlled nodes: the user moves them, a new layout replaces them
        setNodes(layoutedNodes);
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- React Flow controlled edges: the user changes them, a new layout replaces them
        setEdges(layoutedEdges);
    }, [layoutedNodes, layoutedEdges]);

    const viewportHeight = offsetTop > 0 ? `calc(100vh - ${offsetTop}px)` : `calc(100vh - ${220 + 16}px)`;

    const handleCreateAutomationGroup = (name: string) => {
        if (!projectId) return;
        updatePipelines(
            { projectId, pipeline: addAutomationGroup(project?.pipelines, name) },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Automation group created',
                    });
                    setCreateGroupDialogIsOpen(false);
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error creating the automation group',
                    });
                },
            }
        );
    };

    if (getRulesIsLoading) {
        return (
            <Box ref={containerRef} sx={{ width: '100%', height: viewportHeight }}>
                <CircularProgress />
            </Box>
        );
    }

    if (getRulesIsError) {
        return (
            <Typography color="error" fontSize="sm">
                There was an error loading the pipeline
            </Typography>
        );
    }

    return (
        <ReactFlowProvider>
            <Box
                ref={containerRef}
                sx={{
                    width: '100%',
                    display: 'flex',
                    height: viewportHeight,
                    overflow: 'hidden',
                }}
            >
                <Box
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0,
                        backgroundColor: 'background.paper',
                    }}
                >
                    <Box
                        sx={{
                            px: 2,
                            py: 1,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 2,
                            flexShrink: 0,
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="h6" sx={{ flexShrink: 0 }}>
                            Pipeline
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <AddRuleModal isOpen={addRuleModalIsOpen} onClose={() => setAddRuleModalIsOpen(false)} />
                            <Button size="small" variant="contained" onClick={() => setAddRuleModalIsOpen(true)}>
                                <Plus size={16} style={{ marginRight: 8 }} />
                                Automation
                            </Button>
                            <Button size="small" variant="contained" onClick={() => setCreateGroupDialogIsOpen(true)}>
                                <Plus size={16} style={{ marginRight: 8 }} />
                                Automation Group
                            </Button>
                            <CreateAutomationGroupDialog
                                isOpen={createGroupDialogIsOpen}
                                isSubmitting={updatePipelinesIsPending}
                                onClose={() => setCreateGroupDialogIsOpen(false)}
                                onSubmit={handleCreateAutomationGroup}
                            />
                            <PipelineViewSettings
                                graphViewSettings={graphViewSettings}
                                onGraphViewSettingsChange={setGraphViewSettings}
                            />
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: 0,
                            overflow: 'hidden',
                        }}
                    >
                        <Box sx={{ height: '100%', width: '100%', minHeight: 0 }}>
                            <PipelineFlowchart
                                nodes={nodes}
                                edges={edges}
                                onNodesChange={setNodes}
                                onEdgesChange={setEdges}
                            />
                        </Box>
                    </Box>
                </Box>

                <PipelineAutomationsList
                    toggleGroupExpanded={toggleGroupExpanded}
                    graph={graph}
                    graphViewSettings={graphViewSettings}
                />

                <PipelineAppNodeModal isOpen={!!pipelineModal} onClose={closePipelineModal} nodes={nodes} />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectProcessingPipeline;
