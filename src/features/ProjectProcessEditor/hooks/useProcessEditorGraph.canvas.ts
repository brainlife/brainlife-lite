import type { ElkNode } from 'elkjs/lib/elk.bundled.js';
import { Edge, Node, Position, type SetCenter } from 'reactflow';
import type {
    IProcessEditorAppNodeData,
    IProcessEditorDataNodeData,
    IProcessEditorEdgeData,
    ProcessGraph,
    ProcessGraphAppNode,
    ProcessGraphDataNode,
} from '@/domains/instance/ProcessGraph.model';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    DATA_NODE_HEIGHT,
    DATA_NODE_WIDTH,
    PROCESS_EDITOR_APP_NODE_TYPE,
    PROCESS_EDITOR_DATA_NODE_TYPE,
    PROCESS_EDITOR_EDGE_TYPE,
} from '@/domains/instance/useProcessEditorGraph.defs';
import {
    collectElkBendPoints,
    collectHandles,
    inputPortId,
    layoutProcessElkGraph,
    outputPortId,
} from './useProcessEditorGraph.elk';
import { ITask } from '@/domains/instance/Instance.model';

function getNodeAbsolutePosition(
    nodeId: string,
    getNode: (id: string) => Node | undefined
): { x: number; y: number } | undefined {
    const node = getNode(nodeId);
    if (!node) return undefined;
    let x = node.position.x;
    let y = node.position.y;
    let parentId = node.parentId;
    while (parentId) {
        const parent = getNode(parentId);
        if (!parent) break;
        x += parent.position.x;
        y += parent.position.y;
        parentId = parent.parentId;
    }
    return { x, y };
}

export function focusSelectedNode(
    nodeId: string,
    getNode: (id: string) => Node | undefined,
    setCenter: SetCenter
): boolean {
    const absolutePosition = getNodeAbsolutePosition(nodeId, getNode);
    if (!absolutePosition) return false;

    const node = getNode(nodeId);
    const width = node?.width ?? APP_NODE_WIDTH;
    const height = node?.height ?? APP_NODE_HEIGHT;
    setCenter(absolutePosition.x + width / 2, absolutePosition.y + height / 2, {
        zoom: 0.7,
        duration: 500,
    });
    return true;
}

function toAppCanvasNode(
    node: ProcessGraphAppNode,
    task: ITask | undefined,
    layouted: ElkNode | undefined,
    handles: Map<string, IProcessEditorAppNodeData['handles']>
): Node<IProcessEditorAppNodeData> | undefined {
    if (!task) return undefined;
    return {
        id: node.id,
        type: PROCESS_EDITOR_APP_NODE_TYPE,
        position: { x: layouted?.x ?? 0, y: layouted?.y ?? 0 },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        width: APP_NODE_WIDTH,
        height: APP_NODE_HEIGHT,
        data: {
            task,
            appId: node.appId,
            handles: handles.get(node.id),
        },
    };
}

function toDataCanvasNode(
    node: ProcessGraphDataNode,
    layouted: ElkNode | undefined,
    handles: Map<string, IProcessEditorDataNodeData['handles']>
): Node<IProcessEditorDataNodeData> {
    return {
        id: node.id,
        type: PROCESS_EDITOR_DATA_NODE_TYPE,
        position: { x: layouted?.x ?? 0, y: layouted?.y ?? 0 },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        width: DATA_NODE_WIDTH,
        height: DATA_NODE_HEIGHT,
        data: {
            role: node.role,
            producerTaskId: node.producerTaskId,
            outputId: node.outputId,
            datatypeId: node.datatypeId,
            datatypeTags: node.datatypeTags,
            annotations: node.annotations,
            datasetId: node.datasetId,
            subject: node.subject,
            session: node.session,
            isArchived: node.isArchived,
            shouldValidate: node.shouldValidate,
            shouldArchive: node.shouldArchive,
            producerStatus: node.producerStatus,
            validatorTaskId: node.validatorTaskId,
            validatorStatus: node.validatorStatus,
            archiveTaskId: node.archiveTaskId,
            archiveStatus: node.archiveStatus,
            secondaryArchiveTaskId: node.secondaryArchiveTaskId,
            secondaryArchiveStatus: node.secondaryArchiveStatus,
            datatype: node.datatype,
            dataset: node.dataset,
            output: node.output,
            handles: handles.get(node.id),
        },
    };
}

function findElkChild(root: ElkNode, id: string): ElkNode | undefined {
    return (root.children ?? []).find((child) => child.id === id);
}

export async function processGraphToCanvas(
    graph: ProcessGraph,
    tasksById: Map<string, ITask>
): Promise<{ nodes: Node[]; edges: Edge<IProcessEditorEdgeData>[] }> {
    if (graph.nodes.length === 0) {
        return { nodes: [], edges: [] };
    }

    const layoutedRoot = await layoutProcessElkGraph(graph);
    const handles = collectHandles(layoutedRoot);
    const bendPoints = collectElkBendPoints(layoutedRoot);

    const nodes: Node[] = [];
    graph.nodes.forEach((node) => {
        const layouted = findElkChild(layoutedRoot, node.id);
        if (node.kind === 'app') {
            const canvasNode = toAppCanvasNode(node, tasksById.get(node.taskId), layouted, handles);
            if (canvasNode) nodes.push(canvasNode);
            return;
        } else {
            nodes.push(toDataCanvasNode(node, layouted, handles));
        }
    });

    const edges: Edge<IProcessEditorEdgeData>[] = graph.edges.map((edge) => ({
        id: edge.id,
        source: edge.sourceNodeId,
        target: edge.targetNodeId,
        sourceHandle: outputPortId(edge.sourceNodeId, edge.id),
        targetHandle: inputPortId(edge.targetNodeId, edge.id),
        type: PROCESS_EDITOR_EDGE_TYPE,
        style: {
            stroke: edge.color,
            strokeWidth: 2,
        },
        data: {
            sourceId: edge.sourceNodeId,
            targetId: edge.targetNodeId,
            datatypeId: edge.datatypeId,
            datatypeName: edge.datatypeName,
            color: edge.color,
            bendPoints: bendPoints.get(edge.id) ?? [],
        },
    }));

    return { nodes, edges };
}
