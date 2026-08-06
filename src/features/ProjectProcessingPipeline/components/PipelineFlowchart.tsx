import { ENodeType, FlowchartNodeType, IEdgeData, IPipelineAppNodeData } from '@/components/Flowchart/Flowchart.types';
import PipelineFlowchartAppNode from '@/components/Flowchart/FlowchartPipelineAppNode';
import '@components/Flowchart/Flowchart.styles.css';
import { Box } from '@mui/material';
import { PropsWithChildren, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { PIPELINE_EDGE_TYPE, PIPELINE_GROUP_NODE_TYPE } from '../hooks/usePipelineGraph.defs';
import PipelineEdge from './PipelineEdge';
import PipelineGroupNode from './PipelineGroupNode';

const nodeTypes = {
    [FlowchartNodeType.PipelineAppNode]: PipelineFlowchartAppNode,
    [PIPELINE_GROUP_NODE_TYPE]: PipelineGroupNode,
};

const edgeTypes = {
    [PIPELINE_EDGE_TYPE]: PipelineEdge,
};

type PipelineFlowchartProps = PropsWithChildren<{
    nodes: Node[];
    edges: Edge<IEdgeData>[];
    onNodesChange: (nodes: Node[]) => void;
    onEdgesChange: (edges: Edge<IEdgeData>[]) => void;
}>;

function PipelineFlowchart({ children = <></>, nodes, edges, onNodesChange, onEdgesChange }: PipelineFlowchartProps) {
    const { fitView, setCenter, getNode } = useReactFlow();
    const { selectedRule, selectRule, clearSelection } = useNodeSelection();
    const prevSelectedNodeIdRef = useRef<string | null>(null);
    const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

    // Refit whenever the set of visible nodes changes (initial load, group switch)
    const topologySignature = useMemo(() => nodes.map((node) => node.id).join('|'), [nodes]);
    useEffect(() => {
        if (nodes.length === 0) return;
        const timeoutId = window.setTimeout(() => {
            fitView({ maxZoom: 1, duration: 500, padding: 0.3 });
        }, 100);
        return () => window.clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fitView, topologySignature]);

    useEffect(() => {
        const selectedNodeId = selectedRule?.nodeId ?? null;
        if (selectedNodeId && selectedNodeId !== prevSelectedNodeIdRef.current) {
            const focusSelectedNode = () => {
                const node = getNode(selectedNodeId);
                if (!node) return false;
                const width = node.width ?? 0;
                const height = node.height ?? 0;
                setCenter(node.position.x + width / 2, node.position.y + height / 2, {
                    zoom: 0.6,
                    duration: 500,
                });
                return true;
            };

            if (!focusSelectedNode()) {
                const timeoutId = window.setTimeout(() => {
                    focusSelectedNode();
                }, 250);
                prevSelectedNodeIdRef.current = selectedNodeId;
                return () => window.clearTimeout(timeoutId);
            }
        }
        if (!selectedNodeId && prevSelectedNodeIdRef.current) {
            setTimeout(() => {
                fitView({ maxZoom: 1, duration: 500, padding: 0.3 });
            }, 200);
        }
        prevSelectedNodeIdRef.current = selectedNodeId;
    }, [fitView, getNode, selectedRule?.nodeId, setCenter]);

    // Neighborhood highlighting: fade everything not connected to the hovered node
    const { displayNodes, displayEdges } = useMemo(() => {
        if (!hoveredNodeId) return { displayNodes: nodes, displayEdges: edges };

        // Expanded group hover must keep internal app→app edges, not only group-port edges
        const childIdsOfHovered = new Set(
            nodes.filter((node) => node.parentNode === hoveredNodeId).map((node) => node.id)
        );
        const hoveredParentId = nodes.find((node) => node.id === hoveredNodeId)?.parentNode;

        const highlightedEdges = edges.filter((edge) => {
            if (edge.source === hoveredNodeId || edge.target === hoveredNodeId) return true;
            return childIdsOfHovered.has(edge.source) && childIdsOfHovered.has(edge.target);
        });
        if (highlightedEdges.length === 0) return { displayNodes: nodes, displayEdges: edges };

        const highlightedEdgeIds = new Set(highlightedEdges.map((edge) => edge.id));
        const neighborNodeIds = new Set<string>([hoveredNodeId, ...childIdsOfHovered]);
        if (hoveredParentId) neighborNodeIds.add(hoveredParentId);
        highlightedEdges.forEach((edge) => {
            neighborNodeIds.add(edge.source);
            neighborNodeIds.add(edge.target);
        });
        // Keep containers of highlighted nodes, and children of highlighted groups
        nodes.forEach((node) => {
            if (neighborNodeIds.has(node.id) && node.parentNode) neighborNodeIds.add(node.parentNode);
        });
        nodes.forEach((node) => {
            if (node.parentNode && neighborNodeIds.has(node.parentNode)) neighborNodeIds.add(node.id);
        });

        return {
            displayNodes: nodes.map((node) =>
                neighborNodeIds.has(node.id) ? node : { ...node, style: { ...node.style, opacity: 0.2 } }
            ),
            displayEdges: edges.map((edge) =>
                highlightedEdgeIds.has(edge.id)
                    ? { ...edge, style: { ...edge.style, opacity: 1 } }
                    : { ...edge, style: { ...edge.style, opacity: 0.05 } }
            ),
        };
    }, [edges, hoveredNodeId, nodes]);

    const handleNodesChange = useCallback(
        (changes: NodeChange[]) => {
            onNodesChange(applyNodeChanges(changes, nodes));
        },
        [nodes, onNodesChange]
    );

    const handleEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            onEdgesChange(applyEdgeChanges(changes, edges) as Edge<IEdgeData>[]);
        },
        [edges, onEdgesChange]
    );

    const handleNodeMouseEnter = useCallback((_event: React.MouseEvent, node: Node) => {
        setHoveredNodeId(node.id);
    }, []);

    const handleNodeMouseLeave = useCallback(() => {
        setHoveredNodeId(null);
    }, []);

    // URL is the source of truth. Write it only from explicit clicks — not from
    // onSelectionChange, which React Flow also fires when the inspect dialog
    // steals/restores focus and would reopen the modal after clearSelection.
    const handleNodeClick = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            if (node.data?.nodeType !== ENodeType.TASK_OR_RULE) return;
            const appNodeData = node.data as IPipelineAppNodeData;
            selectRule({
                nodeId: node.id,
                ruleId: appNodeData.ruleId,
            });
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
                onNodeMouseEnter={handleNodeMouseEnter}
                onNodeMouseLeave={handleNodeMouseLeave}
                nodesDraggable={false}
                selectionOnDrag={false}
                selectNodesOnDrag={false}
                className="react-flow-nodes"
                fitView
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
