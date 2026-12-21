import ELK, { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk.bundled.js';
import type { IPipelineNodeHandle, PipelineCanvasGraph } from '@/domains/pipeline/PipelineGraph.model';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    GROUP_NODE_HEIGHT,
    GROUP_NODE_WIDTH,
    getCanvasNodeGroupId,
} from './pipelineGraph.defs';

/** Gap between ports on the same side — keep in sync on app nodes and group containers */
const PORT_PORT_SPACING = '96';
const PORTS_SURROUNDING = '[top=40,left=0,bottom=40,right=0]';

/** Floor for expanded group containers so header text isn't clipped with few child nodes */
export const EXPANDED_GROUP_MIN_WIDTH = 560;
export const EXPANDED_GROUP_MIN_HEIGHT = 520;

const elk = new ELK();

/** Sugiyama (layered) layout; expanded groups are nested compound nodes */
const SUGIYAMA_LAYOUT_OPTIONS: Record<string, string> = {
    'elk.algorithm': 'layered',
    'elk.direction': 'RIGHT',
    'elk.edgeRouting': 'ORTHOGONAL',
    'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
    'elk.layered.unnecessaryBendpoints': 'true',
    // Vertical spacing (same layer, for LEFT→RIGHT direction)
    'elk.spacing.nodeNode': '180',
    // Keep routed edges clear of node bodies and of each other (labels need room)
    'elk.spacing.edgeNode': '100',
    'elk.spacing.edgeEdge': '110',
    'elk.spacing.componentComponent': '180',
    // Horizontal gap between layers — room for inline edge status chips
    'elk.layered.spacing.nodeNodeBetweenLayers': '640',
    'elk.layered.spacing.edgeNodeBetweenLayers': '140',
    'elk.layered.spacing.edgeEdgeBetweenLayers': '120',
    'elk.padding': '[top=48,left=48,bottom=48,right=48]',
};

export function inputPortId(nodeId: string, edgeId: string): string {
    return `${nodeId}:in:${edgeId}`;
}

export function isInputPort(portId: string): boolean {
    return portId.includes(':in:');
}

export function outputPortId(nodeId: string, edgeId: string): string {
    return `${nodeId}:out:${edgeId}`;
}

export function isOutputPort(portId: string): boolean {
    return portId.includes(':out:');
}

/**
 * One west/east port per incident edge so ELK can order fan-in/fan-out and
 * React Flow can attach each edge to its own handle.
 */
function buildElkPorts(id: string, incomingEdgeIds: string[], outgoingEdgeIds: string[]) {
    if (incomingEdgeIds.length === 0 && outgoingEdgeIds.length === 0) {
        return [
            {
                id: `${id}:input`,
                width: 1,
                height: 1,
                layoutOptions: { 'elk.port.side': 'WEST', 'elk.port.borderOffset': '0' },
            },
            {
                id: `${id}:output`,
                width: 1,
                height: 1,
                layoutOptions: { 'elk.port.side': 'EAST', 'elk.port.borderOffset': '0' },
            },
        ];
    }
    return [
        ...incomingEdgeIds.map((edgeId) => ({
            id: inputPortId(id, edgeId),
            width: 1,
            height: 1,
            layoutOptions: { 'elk.port.side': 'WEST', 'elk.port.borderOffset': '0' },
        })),
        ...outgoingEdgeIds.map((edgeId) => ({
            id: outputPortId(id, edgeId),
            width: 1,
            height: 1,
            layoutOptions: { 'elk.port.side': 'EAST', 'elk.port.borderOffset': '0' },
        })),
    ];
}

function buildElkAppNode(
    id: string,
    width: number,
    height: number,
    incomingEdgeIds: string[] = [],
    outgoingEdgeIds: string[] = []
): ElkNode {
    return {
        id,
        width,
        height,
        layoutOptions: {
            'elk.portConstraints': 'FIXED_SIDE',
            // Spread fan-in/fan-out ports so parallel edges (and their labels) don't stack
            'elk.spacing.portsSurrounding': PORTS_SURROUNDING,
            'elk.spacing.portPort': PORT_PORT_SPACING,
        },
        ports: buildElkPorts(id, incomingEdgeIds, outgoingEdgeIds),
    };
}

/** Room inside an expanded group container for the GROUP label + multi-line name */
const GROUP_CONTAINER_PADDING = '[top=200,left=72,bottom=72,right=72]';

/** Horizontal gap between layers inside an expanded rule group (LEFT→RIGHT) */
const GROUP_NODE_NODE_BETWEEN_LAYERS = '640';

/** Vertical gap between nodes in the same layer inside an expanded rule group */
const GROUP_NODE_NODE_SPACING = '240';

/**
 * Collect orthogonal bend points from a laid-out ELK graph. Coordinates are
 * translated into root graph space (nested compound edges get parent offsets).
 * Start/end points are omitted — React Flow handle positions are used instead.
 */
export function collectElkBendPoints(layoutedRoot: ElkNode): Map<string, { x: number; y: number }[]> {
    const edgeIdToBendPoints = new Map<string, { x: number; y: number }[]>();

    const visit = (node: ElkNode, offsetX: number, offsetY: number) => {
        ((node.edges || []) as ElkExtendedEdge[]).forEach((edge) => {
            const bendPoints: { x: number; y: number }[] = [];
            (edge.sections || []).forEach((section) => {
                (section.bendPoints || []).forEach((point) => {
                    bendPoints.push({ x: point.x + offsetX, y: point.y + offsetY });
                });
            });
            edgeIdToBendPoints.set(edge.id, bendPoints);
        });
        (node.children || []).forEach((child) => {
            visit(child, offsetX + (child.x ?? 0), offsetY + (child.y ?? 0));
        });
    };

    visit(layoutedRoot, 0, 0);
    return edgeIdToBendPoints;
}

/** Read laid-out port Y positions so React Flow handles match ELK's edge ordering */
export function collectHandles(layoutedRoot: ElkNode): Map<string, IPipelineNodeHandle[]> {
    const nodeIdToHandles = new Map<string, IPipelineNodeHandle[]>();

    const visit = (node: ElkNode) => {
        const handles: IPipelineNodeHandle[] = [];
        (node.ports ?? []).forEach((port) => {
            const isTarget = isInputPort(port.id);
            const isSource = isOutputPort(port.id);
            if (!isTarget && !isSource) return;
            handles.push({
                id: port.id,
                type: isSource ? 'source' : 'target',
                top: (port.y ?? 0) + (port.height ?? 1) / 2,
            });
        });
        if (handles.length > 0) {
            nodeIdToHandles.set(node.id, handles);
        }
        (node.children ?? []).forEach(visit);
    };

    visit(layoutedRoot);
    return nodeIdToHandles;
}

/**
 * This function computes the incoming and outgoing edges for each node in the canvas graph.
 * That includes free floating nodes as well as container nodes.
 */
function collectIncidentEdgeIds(canvasGraph: PipelineCanvasGraph): {
    nodeIdToIncoming: Map<string, string[]>;
    nodeIdToOutgoing: Map<string, string[]>;
} {
    const nodeIdToIncoming = new Map<string, string[]>();
    const nodeIdToOutgoing = new Map<string, string[]>();
    canvasGraph.canvasEdges.forEach((edge) => {
        const outgoing = nodeIdToOutgoing.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge.id);
        nodeIdToOutgoing.set(edge.sourceNodeId, outgoing);
        const incoming = nodeIdToIncoming.get(edge.targetNodeId) ?? [];
        incoming.push(edge.id);
        nodeIdToIncoming.set(edge.targetNodeId, incoming);
    });
    return { nodeIdToIncoming, nodeIdToOutgoing };
}

function buildElkGraph(canvasGraph: PipelineCanvasGraph): ElkNode {
    const containerGroupIds = new Set(canvasGraph.expandedGroupNodes.map((group) => group.groupId));
    const { nodeIdToIncoming, nodeIdToOutgoing } = collectIncidentEdgeIds(canvasGraph);
    const children: ElkNode[] = [];

    // Collapsed groups: leaf nodes with one port per incident inter-group edge
    canvasGraph.collapsedGroupNodes.forEach((groupNode) => {
        children.push(
            buildElkAppNode(
                groupNode.id,
                GROUP_NODE_WIDTH,
                GROUP_NODE_HEIGHT,
                nodeIdToIncoming.get(groupNode.id) ?? [],
                nodeIdToOutgoing.get(groupNode.id) ?? []
            )
        );
    });

    // Free-floating ungrouped rules: root-level app nodes (merged one per app)
    canvasGraph.canvasNodes.forEach((node) => {
        if (node.groupId && containerGroupIds.has(node.groupId)) return;
        children.push(
            buildElkAppNode(
                node.id,
                APP_NODE_WIDTH,
                APP_NODE_HEIGHT,
                nodeIdToIncoming.get(node.id) ?? [],
                nodeIdToOutgoing.get(node.id) ?? []
            )
        );
    });

    const nodeIdToContainer = new Map<string, string>();
    canvasGraph.canvasNodes.forEach((node) => {
        if (node.groupId && containerGroupIds.has(node.groupId)) {
            nodeIdToContainer.set(node.id, getCanvasNodeGroupId(node.groupId));
        }
    });

    // ELK requires an edge to live in the lowest common ancestor of its endpoints: each group or node is a descendent of root.
    // edges within one expanded group belong to that group; inter-group / free edges attach at the root.
    // Sort edges into root edges and container edges.
    const rootEdges: { id: string; sources: string[]; targets: string[] }[] = [];
    const containerIdToEdges = new Map<string, { id: string; sources: string[]; targets: string[] }[]>();
    canvasGraph.canvasEdges.forEach((edge) => {
        const elkEdge = {
            id: edge.id,
            sources: [outputPortId(edge.sourceNodeId, edge.id)],
            targets: [inputPortId(edge.targetNodeId, edge.id)],
        };
        const sourceContainerId = nodeIdToContainer.get(edge.sourceNodeId);
        const targetContainerId = nodeIdToContainer.get(edge.targetNodeId);
        if (sourceContainerId && sourceContainerId === targetContainerId) {
            const containerEdges = containerIdToEdges.get(sourceContainerId) ?? [];
            containerEdges.push(elkEdge);
            containerIdToEdges.set(sourceContainerId, containerEdges);
            return;
        }
        rootEdges.push(elkEdge);
    });

    // build expanded group nodes and the app nodes/edges inside them
    canvasGraph.expandedGroupNodes.forEach((group) => {
        children.push({
            id: group.id,
            layoutOptions: {
                'elk.portConstraints': 'FIXED_SIDE',
                'elk.nodeSize.constraints': 'MINIMUM_SIZE',
                'elk.nodeSize.minimum': `(${EXPANDED_GROUP_MIN_WIDTH}, ${EXPANDED_GROUP_MIN_HEIGHT})`,
                'elk.padding': GROUP_CONTAINER_PADDING,
                'elk.layered.spacing.nodeNodeBetweenLayers': GROUP_NODE_NODE_BETWEEN_LAYERS,
                'elk.spacing.nodeNode': GROUP_NODE_NODE_SPACING,
                'elk.spacing.edgeNode': '100',
                'elk.spacing.edgeEdge': '110',
                'elk.layered.spacing.edgeNodeBetweenLayers': '110',
                'elk.layered.spacing.edgeEdgeBetweenLayers': '110',
                // Keep west/east ports on the outer border, not inset by padding
                'elk.spacing.portsSurrounding': PORTS_SURROUNDING,
                'elk.spacing.portPort': PORT_PORT_SPACING,
            },
            ports: buildElkPorts(group.id, nodeIdToIncoming.get(group.id) ?? [], nodeIdToOutgoing.get(group.id) ?? []),
            children: canvasGraph.canvasNodes
                .filter((node) => node.groupId === group.groupId)
                .map((node) =>
                    buildElkAppNode(
                        node.id,
                        APP_NODE_WIDTH,
                        APP_NODE_HEIGHT,
                        nodeIdToIncoming.get(node.id) ?? [],
                        nodeIdToOutgoing.get(node.id) ?? []
                    )
                ),
            edges: containerIdToEdges.get(group.id) ?? [],
        });
    });

    return {
        id: 'root',
        layoutOptions: SUGIYAMA_LAYOUT_OPTIONS,
        children,
        edges: rootEdges,
    };
}

export async function layoutElkGraph(canvasGraph: PipelineCanvasGraph): Promise<ElkNode> {
    return elk.layout(buildElkGraph(canvasGraph));
}
