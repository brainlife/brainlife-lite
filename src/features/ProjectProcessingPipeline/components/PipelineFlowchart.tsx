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
import usePipelineSelection from '../hooks/usePipelineSelection';
import { PIPELINE_EDGE_TYPE, PIPELINE_GROUP_NODE_TYPE } from '../pipelineGraphToReactFlow';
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
    const { selectedRule, selectRule, clearSelection } = usePipelineSelection();
    const prevSelectedNodeIdRef = useRef<string | null>(null);
    const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
    // Long-span edges start collapsed; ids here are currently revealed
    const [revealedLongSpanEdgeIds, setRevealedLongSpanEdgeIds] = useState<ReadonlySet<string>>(() => new Set());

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

    // Drop reveal toggles when the edge set changes (e.g. switching rule groups)
    const edgeIdsSignature = useMemo(() => edges.map((edge) => edge.id).join('|'), [edges]);
    useEffect(() => {
        setRevealedLongSpanEdgeIds(new Set());
    }, [edgeIdsSignature]);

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

    const toggleLongSpanEdge = useCallback((edgeId: string) => {
        setRevealedLongSpanEdgeIds((previous) => {
            const next = new Set(previous);
            if (next.has(edgeId)) {
                next.delete(edgeId);
            } else {
                next.add(edgeId);
            }
            return next;
        });
    }, []);

    const edgesWithRevealState = useMemo(
        () =>
            edges.map((edge) => {
                if (!edge.data?.longSpan) return edge;
                const revealed = revealedLongSpanEdgeIds.has(edge.id);
                return {
                    ...edge,
                    data: {
                        ...edge.data,
                        revealed,
                        onToggleLongSpan: () => toggleLongSpanEdge(edge.id),
                    },
                };
            }),
        [edges, revealedLongSpanEdgeIds, toggleLongSpanEdge]
    );

    // Neighborhood highlighting: fade everything not connected to the hovered node
    const { displayNodes, displayEdges } = useMemo(() => {
        if (!hoveredNodeId) return { displayNodes: nodes, displayEdges: edgesWithRevealState };

        // Expanded group hover must keep internal app→app edges, not only group-port edges
        const childIdsOfHovered = new Set(
            nodes.filter((node) => node.parentNode === hoveredNodeId).map((node) => node.id)
        );
        const hoveredParentId = nodes.find((node) => node.id === hoveredNodeId)?.parentNode;

        const highlightedEdges = edgesWithRevealState.filter((edge) => {
            if (edge.source === hoveredNodeId || edge.target === hoveredNodeId) return true;
            return childIdsOfHovered.has(edge.source) && childIdsOfHovered.has(edge.target);
        });
        if (highlightedEdges.length === 0) return { displayNodes: nodes, displayEdges: edgesWithRevealState };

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
            displayEdges: edgesWithRevealState.map((edge) =>
                highlightedEdgeIds.has(edge.id)
                    ? { ...edge, style: { ...edge.style, opacity: 1 } }
                    : { ...edge, style: { ...edge.style, opacity: 0.05 } }
            ),
        };
    }, [edgesWithRevealState, hoveredNodeId, nodes]);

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

    const handleEdgeClick = useCallback(
        (_event: React.MouseEvent, edge: Edge<IEdgeData>) => {
            if (!edge.data?.longSpan) return;
            toggleLongSpanEdge(edge.id);
        },
        [toggleLongSpanEdge]
    );

    const handleSelectionChange = useCallback(
        ({ nodes: selectedNodes }: { nodes: Node[] }) => {
            if (selectedNodes[0]?.dragging) return;

            if (selectedNodes.length === 0) {
                if (selectedRule) clearSelection();
                return;
            }

            const selectedNode = selectedNodes[0];
            if (selectedNode.data?.nodeType !== ENodeType.TASK_OR_RULE) return;

            const appNodeData = selectedNode.data as IPipelineAppNodeData;
            if (selectedRule?.ruleId === appNodeData.ruleId) return;

            selectRule({
                nodeId: selectedNode.id,
                ruleId: appNodeData.ruleId,
            });
        },
        [clearSelection, selectRule, selectedRule]
    );

    return (
        <Box width="100%" height="100%">
            <ReactFlow
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onSelectionChange={handleSelectionChange}
                onEdgeClick={handleEdgeClick}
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
