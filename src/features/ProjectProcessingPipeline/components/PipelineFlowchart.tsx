import PipelineAppNode from '@/features/ProjectProcessingPipeline/components/PipelineAppNode';
import { Box } from '@mui/material';
import { PropsWithChildren, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
    applyEdgeChanges,
    applyNodeChanges,
    Background,
    BackgroundVariant,
    Edge,
    EdgeChange,
    MiniMap,
    Node,
    NodeChange,
    useReactFlow,
} from 'reactflow';
// eslint-disable-next-line no-restricted-imports -- React Flow's required base stylesheet
import 'reactflow/dist/style.css';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import { focusSelectedNode } from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraph.canvas';
import {
    PIPELINE_APP_NODE_TYPE,
    PIPELINE_EDGE_TYPE,
    PIPELINE_GROUP_NODE_TYPE,
} from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.defs';
import useGraphHover from '@/lib/useGraphHover';
import type { IPipelineAppNodeData, IPipelineEdgeData } from '@/domains/pipeline/PipelineGraph.model';
import PipelineEdge from '@/features/ProjectProcessingPipeline/Graph/PipelineEdge';
import PipelineGroupNode from '@/features/ProjectProcessingPipeline/Graph/PipelineGroupNode';

const nodeTypes = {
    [PIPELINE_APP_NODE_TYPE]: PipelineAppNode,
    [PIPELINE_GROUP_NODE_TYPE]: PipelineGroupNode,
};

const edgeTypes = {
    [PIPELINE_EDGE_TYPE]: PipelineEdge,
};

type PipelineFlowchartProps = PropsWithChildren<{
    nodes: Node[];
    edges: Edge<IPipelineEdgeData>[];
    onNodesChange: (nodes: Node[]) => void;
    onEdgesChange: (edges: Edge<IPipelineEdgeData>[]) => void;
}>;

function PipelineFlowchart({ children = <></>, nodes, edges, onNodesChange, onEdgesChange }: PipelineFlowchartProps) {
    const { fitView, getNode, setCenter } = useReactFlow();
    const { pipelineModal, openPipelineModal, closePipelineModal } = useProjectProcessingNavigation();
    const { displayNodes, displayEdges, onNodeMouseEnter, onNodeMouseLeave } = useGraphHover(nodes, edges);

    // Refit whenever the set of visible nodes changes (initial load, group switch).
    // Skip when a node is focused — otherwise this runs instead of focusSelectedNode. HOWEVER do not set
    // selection as a dependency, otherwise every time its value changes it will cause fitView to run
    const topologySignature = useMemo(() => nodes.map((node) => node.id).join('|'), [nodes]);
    useEffect(() => {
        if (nodes.length === 0) return;
        if (pipelineModal) return;
        const timeoutId = window.setTimeout(() => {
            fitView({ duration: 500 });
        }, 100);
        return () => window.clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `nodes` and `pipelineModal` are deliberately omitted; the comment above explains why selection must not retrigger fitView
    }, [fitView, topologySignature]);

    const focusedCanvasNodeId = useMemo(() => {
        if (!pipelineModal) return null;
        const match = nodes.find((node) => {
            if (node.type !== PIPELINE_APP_NODE_TYPE) return false;
            const data = node.data as IPipelineAppNodeData;
            return data.ruleIds.includes(pipelineModal.ruleId);
        });
        return match?.id ?? null;
    }, [nodes, pipelineModal]);
    useEffect(() => {
        if (focusedCanvasNodeId) {
            if (!focusSelectedNode(focusedCanvasNodeId, getNode, setCenter)) {
                window.setTimeout(() => {
                    focusSelectedNode(focusedCanvasNodeId, getNode, setCenter);
                }, 1000);
            }
        }
    }, [focusedCanvasNodeId, getNode, setCenter]);

    const handleNodesChange = useCallback(
        (changes: NodeChange[]) => {
            onNodesChange(applyNodeChanges(changes, nodes));
        },
        [nodes, onNodesChange]
    );

    const handleEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            onEdgesChange(applyEdgeChanges(changes, edges) as Edge<IPipelineEdgeData>[]);
        },
        [edges, onEdgesChange]
    );

    // URL is the source of truth. Write it only from explicit clicks — not from
    // onSelectionChange, which React Flow also fires when the inspect dialog
    // steals/restores focus and would reopen the modal after close.
    const handleNodeClick = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            if (node.type !== PIPELINE_APP_NODE_TYPE) return;
            const appNodeData = node.data as IPipelineAppNodeData;
            const anchorRuleId = appNodeData.ruleIds[0];
            if (!anchorRuleId) return;
            openPipelineModal(anchorRuleId, appNodeData.ruleIds.length === 1 ? 'summary' : 'list');
        },
        [openPipelineModal]
    );

    const handlePaneClick = useCallback(() => {
        if (pipelineModal) closePipelineModal();
    }, [closePipelineModal, pipelineModal]);

    return (
        <Box width="100%" height="100%">
            <ReactFlow
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onNodeClick={handleNodeClick}
                onPaneClick={handlePaneClick}
                onNodeMouseEnter={onNodeMouseEnter}
                onNodeMouseLeave={onNodeMouseLeave}
                nodesDraggable={false}
                selectionOnDrag={false}
                selectNodesOnDrag={false}
                minZoom={0.05}
                maxZoom={4}
                multiSelectionKeyCode={null}
                selectionKeyCode={null}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                nodes={displayNodes}
                edges={displayEdges}
                onError={(code, message) => {
                    console.error(`[ReactFlow ${code}] ${message}`);
                }}
                panOnDrag={[0]}
            >
                <Box>{children}</Box>
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
            </ReactFlow>
        </Box>
    );
}

export default PipelineFlowchart;
