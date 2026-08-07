import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import PipelineFlowchartAppNode from '@/components/Flowchart/FlowchartPipelineAppNode';
import '@components/Flowchart/Flowchart.styles.css';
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
import 'reactflow/dist/style.css';
import { useNodeSelection } from '../contexts/NodeSelectionContext';
import { PIPELINE_EDGE_TYPE } from '../hooks/usePipelineGraph.defs';
import usePipelineGraphFocus from '../hooks/usePipelineGraphFocus';
import usePipelineGraphHover from '../hooks/usePipelineGraphHover';
import type { IPipelineAppNodeData, IPipelineEdgeData } from '../pipeline.types';
import PipelineEdge from './PipelineEdge';
import PipelineGroupNode from './PipelineGroupNode';

const nodeTypes = {
    [FlowchartNodeType.PipelineAppNode]: PipelineFlowchartAppNode,
    [FlowchartNodeType.PipelineGroupNode]: PipelineGroupNode,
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
    const { fitView } = useReactFlow();
    const { selectedRule, selectRule, clearSelection, focusedRuleId } = useNodeSelection();
    const { displayNodes, displayEdges, onNodeMouseEnter, onNodeMouseLeave } = usePipelineGraphHover(nodes, edges);
    usePipelineGraphFocus(nodes);

    // Refit whenever the set of visible nodes changes (initial load, group switch).
    // Skip while a rule is focused — otherwise this undoes URL/list setCenter.
    const topologySignature = useMemo(() => nodes.map((node) => node.id).join('|'), [nodes]);
    useEffect(() => {
        if (nodes.length === 0 || focusedRuleId) return;
        const timeoutId = window.setTimeout(() => {
            fitView({ duration: 500 });
        }, 100);
        return () => window.clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fitView, topologySignature, focusedRuleId]);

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
    // steals/restores focus and would reopen the modal after clearSelection.
    const handleNodeClick = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            if (node.type !== FlowchartNodeType.PipelineAppNode) return;
            const appNodeData = node.data as IPipelineAppNodeData;
            selectRule(appNodeData.ruleId);
        },
        [selectRule]
    );

    const handlePaneClick = useCallback(() => {
        if (selectedRule) clearSelection();
    }, [clearSelection, selectedRule]);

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
                onError={() => {}}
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
