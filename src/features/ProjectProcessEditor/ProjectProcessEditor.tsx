import ProcessEditorActions from '@/features/ProjectProcessEditor/components/ProcessEditorActions';
import ProcessEditorFlowchart from '@/features/ProjectProcessEditor/components/ProcessEditorFlowchart';
import ProcessEditorInventory from '@/features/ProjectProcessEditor/components/ProcessEditorInventory';
import ProcessEditorNodeModal from '@/features/ProjectProcessEditor/components/ProcessEditorNodeModal';
import useProcessEditorGraph from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Edge, Node, ReactFlowProvider } from 'reactflow';
import type { IProcessEditorEdgeData, ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';

function ProjectProcessEditor() {
    const { instanceId } = useParams<{ projectId: string; instanceId: string }>();
    const { processEditorNodeId, goToProcessEditor } = useProjectProcessingNavigation();

    const {
        data: instance,
        isLoading: instanceIsLoading,
        isError: instanceIsError,
    } = useQuery(instanceQueries.byId(instanceId));
    const {
        graph,
        layoutedNodes,
        layoutedEdges,
        tasksById,
        isLoading: graphIsLoading,
        isError: graphIsError,
    } = useProcessEditorGraph(instanceId);

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge<IProcessEditorEdgeData>[]>([]);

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
    }, [graphIsLoading, instanceIsLoading]);

    useEffect(() => {
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- React Flow owns these controlled nodes after the layout seeds them
        setNodes(layoutedNodes);
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- React Flow owns these controlled edges after the layout seeds them
        setEdges(layoutedEdges);
    }, [layoutedEdges, layoutedNodes]);

    const dataNodes = useMemo(
        () => graph.nodes.filter((node): node is ProcessGraphDataNode => node.kind === 'data'),
        [graph.nodes]
    );

    const viewportHeight = offsetTop > 0 ? `calc(100vh - ${offsetTop}px)` : `calc(100vh - ${220 + 16}px)`;

    if (instanceIsLoading || graphIsLoading) {
        return (
            <Box ref={containerRef} sx={{ width: '100%', height: viewportHeight }}>
                <CircularProgress />
            </Box>
        );
    }

    if (instanceIsError || graphIsError || !instance || !instanceId) {
        return (
            <Box my={2}>
                <Typography color="warning">Could not find process</Typography>
            </Box>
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
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <ProcessEditorActions instance={instance} dataNodes={dataNodes} tasksById={tasksById} />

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
                        <Box sx={{ height: '100%', width: '100%', minHeight: 0 }}>
                            <ProcessEditorFlowchart
                                nodes={nodes}
                                edges={edges}
                                onNodesChange={setNodes}
                                onEdgesChange={setEdges}
                            />
                        </Box>
                    </Box>
                </Box>

                <ProcessEditorInventory graph={graph} />

                <ProcessEditorNodeModal
                    isOpen={!!processEditorNodeId}
                    onClose={() => {
                        if (instanceId) goToProcessEditor(instanceId);
                    }}
                    nodes={nodes}
                    tasksById={tasksById}
                />
            </Box>
        </ReactFlowProvider>
    );
}

export default ProjectProcessEditor;
