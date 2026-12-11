import ProcessEditorAppNode from '@/features/ProjectProcessEditor/components/ProcessEditorAppNode';
import ProcessEditorDataNode from '@/features/ProjectProcessEditor/components/ProcessEditorDataNode';
import ProcessEditorEdge from '@/features/ProjectProcessEditor/components/ProcessEditorEdge';
import {
    PROCESS_EDITOR_APP_NODE_TYPE,
    PROCESS_EDITOR_DATA_NODE_TYPE,
    PROCESS_EDITOR_EDGE_TYPE,
} from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph.defs';
import { focusSelectedNode } from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph.canvas';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import usePipelineGraphHover from '@/features/ProjectProcessingPipeline/hooks/usePipelineGraphHover';
import type { IProcessEditorEdgeData } from '@/features/ProjectProcessEditor/processEditor.types';
import { Box } from '@mui/material';
import { PropsWithChildren, useCallback, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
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

const nodeTypes = {
    [PROCESS_EDITOR_APP_NODE_TYPE]: ProcessEditorAppNode,
    [PROCESS_EDITOR_DATA_NODE_TYPE]: ProcessEditorDataNode,
};

const edgeTypes = {
    [PROCESS_EDITOR_EDGE_TYPE]: ProcessEditorEdge,
};

type ProcessEditorFlowchartProps = PropsWithChildren<{
    nodes: Node[];
    edges: Edge<IProcessEditorEdgeData>[];
    onNodesChange: (nodes: Node[]) => void;
    onEdgesChange: (edges: Edge<IProcessEditorEdgeData>[]) => void;
}>;

function ProcessEditorFlowchart({
    children = <></>,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
}: ProcessEditorFlowchartProps) {
    const { instanceId } = useParams<{ instanceId: string }>();
    const { fitView, getNode, setCenter } = useReactFlow();
    const { processEditorNodeId, goToProcessEditor } = useProjectProcessingNavigation();

    const selectedNodes = useMemo(
        () => nodes.map((node) => ({ ...node, selected: node.id === processEditorNodeId })),
        [nodes, processEditorNodeId]
    );
    const { displayNodes, displayEdges, onNodeMouseEnter, onNodeMouseLeave } = usePipelineGraphHover(
        selectedNodes,
        edges
    );

    const topologySignature = useMemo(() => nodes.map((node) => node.id).join('|'), [nodes]);
    useEffect(() => {
        if (nodes.length === 0) return;
        if (processEditorNodeId) return;
        const timeoutId = window.setTimeout(() => {
            fitView({ duration: 500 });
        }, 100);
        return () => window.clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `nodes` and `processEditorNodeId` are deliberately omitted so only a change in the set of node ids (topologySignature) refits the view
    }, [fitView, topologySignature]);

    useEffect(() => {
        if (!processEditorNodeId) return;
        if (!focusSelectedNode(processEditorNodeId, getNode, setCenter)) {
            const timeoutId = window.setTimeout(() => {
                focusSelectedNode(processEditorNodeId, getNode, setCenter);
            }, 400);
            return () => window.clearTimeout(timeoutId);
        }
    }, [getNode, processEditorNodeId, setCenter, topologySignature]);

    const handleNodesChange = useCallback(
        (changes: NodeChange[]) => {
            onNodesChange(applyNodeChanges(changes, nodes));
        },
        [nodes, onNodesChange]
    );

    const handleEdgesChange = useCallback(
        (changes: EdgeChange[]) => {
            onEdgesChange(applyEdgeChanges(changes, edges) as Edge<IProcessEditorEdgeData>[]);
        },
        [edges, onEdgesChange]
    );

    const handleNodeClick = useCallback(
        (_event: React.MouseEvent, node: Node) => {
            if (!instanceId) return;
            goToProcessEditor(instanceId, node);
        },
        [goToProcessEditor, instanceId]
    );

    const handlePaneClick = useCallback(() => {
        if (!instanceId) return;
        goToProcessEditor(instanceId);
    }, [goToProcessEditor, instanceId]);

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

export default ProcessEditorFlowchart;
