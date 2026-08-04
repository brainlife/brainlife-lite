import { IEdgeData } from '@/components/Flowchart/Flowchart.types';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Edge, Node, ReactFlowProvider } from 'reactflow';
import usePipelineGraph from '../hooks/usePipelineGraph';
import usePipelineSelection from '../hooks/usePipelineSelection';
import AddRuleModal from './AddRuleModal';
import PipelineAutomationsList from './PipelineAutomationsList';
import PipelineFlowchart from './PipelineFlowchart';
import RuleInspectModal from './RuleInspectModal';

function Pipeline() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const {
        data: rules,
        isLoading: getRulesIsLoading,
        isError: getRulesIsError,
    } = useQuery(ruleQueries.projects.id(projectId));

    const [addRuleModalIsOpen, setAddRuleModalIsOpen] = useState(false);
    const { selectedRule, clearSelection } = usePipelineSelection();

    const { graph, layoutedNodes, layoutedEdges } = usePipelineGraph(rules, project?.pipelines);

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge<IEdgeData>[]>([]);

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
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
    }, [layoutedNodes, layoutedEdges]);

    useEffect(() => {
        const selectedNodeId = selectedRule?.nodeId ?? null;
        setNodes((previousNodes) => {
            let didChange = false;
            const nextNodes = previousNodes.map((node) => {
                const selected = selectedNodeId !== null && node.id === selectedNodeId;
                if (node.selected === selected) return node;
                didChange = true;
                return { ...node, selected };
            });
            return didChange ? nextNodes : previousNodes;
        });
    }, [selectedRule?.nodeId]);

    const viewportHeight = offsetTop > 0 ? `calc(100vh - ${offsetTop}px)` : `calc(100vh - ${220 + 16}px)`;

    if (getRulesIsLoading) {
        return (
            <Box ref={containerRef} sx={{ width: '100%', height: viewportHeight }}>
                <Skeleton sx={{ transformOrigin: '0 0', transform: 'none', height: '100%', width: '100%' }} />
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
        <Box
            ref={containerRef}
            sx={{
                width: '100%',
                display: 'flex',
                height: viewportHeight,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <Box
                    sx={{
                        px: 2,
                        py: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 2,
                        flexShrink: 0,
                    }}
                >
                    <Typography variant="h6" sx={{ flexShrink: 0 }}>
                        Pipeline
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <AddRuleModal isOpen={addRuleModalIsOpen} onClose={() => setAddRuleModalIsOpen(false)} />
                        <Button size="small" onClick={() => setAddRuleModalIsOpen(true)} disableElevation>
                            Add Automation
                        </Button>
                        <Button size="small" onClick={() => setAddRuleModalIsOpen(true)} disableElevation>
                            Hide Inactive Automations
                        </Button>
                    </Box>
                </Box>

                <Box
                    sx={{
                        flex: 1,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0,
                        overflow: 'hidden',
                    }}
                >
                    <ReactFlowProvider>
                        <Box sx={{ height: '100%', width: '100%', minHeight: 0 }}>
                            <PipelineFlowchart
                                nodes={nodes}
                                edges={edges}
                                onNodesChange={setNodes}
                                onEdgesChange={setEdges}
                            />
                        </Box>
                    </ReactFlowProvider>
                </Box>
            </Box>

            <PipelineAutomationsList graph={graph} />

            <RuleInspectModal ruleId={selectedRule?.ruleId} isOpen={!!selectedRule} onClose={clearSelection} />
        </Box>
    );
}

export default Pipeline;
