import ELK, { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk.bundled.js';
import type { ProcessEditorNodeHandle, ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    DATA_NODE_HEIGHT,
    DATA_NODE_WIDTH,
} from '@/domains/instance/useProcessEditorGraph.defs';

const PORT_PORT_SPACING = '72';
const PORTS_SURROUNDING = '[top=28,left=0,bottom=28,right=0]';

const elk = new ELK();

const SUGIYAMA_LAYOUT_OPTIONS: Record<string, string> = {
    'elk.algorithm': 'layered',
    'elk.direction': 'RIGHT',
    'elk.edgeRouting': 'ORTHOGONAL',
    'elk.layered.unnecessaryBendpoints': 'true',
    'elk.spacing.nodeNode': '120',
    'elk.spacing.edgeNode': '72',
    'elk.spacing.edgeEdge': '80',
    'elk.spacing.componentComponent': '140',
    'elk.layered.spacing.nodeNodeBetweenLayers': '280',
    'elk.layered.spacing.edgeNodeBetweenLayers': '80',
    'elk.layered.spacing.edgeEdgeBetweenLayers': '72',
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

function collectIncidentEdgeIds(graph: ProcessGraph): {
    nodeIdToIncomingEdges: Map<string, string[]>;
    nodeIdToOutgoingEdges: Map<string, string[]>;
} {
    const nodeIdToIncomingEdges = new Map<string, string[]>();
    const nodeIdToOutgoingEdges = new Map<string, string[]>();
    graph.edges.forEach((edge) => {
        const outgoing = nodeIdToOutgoingEdges.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge.id);
        nodeIdToOutgoingEdges.set(edge.sourceNodeId, outgoing);
        const incoming = nodeIdToIncomingEdges.get(edge.targetNodeId) ?? [];
        incoming.push(edge.id);
        nodeIdToIncomingEdges.set(edge.targetNodeId, incoming);
    });
    return { nodeIdToIncomingEdges: nodeIdToIncomingEdges, nodeIdToOutgoingEdges: nodeIdToOutgoingEdges };
}

function buildElkGraph(graph: ProcessGraph): ElkNode {
    const { nodeIdToIncomingEdges, nodeIdToOutgoingEdges } = collectIncidentEdgeIds(graph);

    return {
        id: 'root',
        layoutOptions: SUGIYAMA_LAYOUT_OPTIONS,
        children: graph.nodes.map((node) => {
            const isApp = node.kind === 'app';
            return {
                id: node.id,
                width: isApp ? APP_NODE_WIDTH : DATA_NODE_WIDTH,
                height: isApp ? APP_NODE_HEIGHT : DATA_NODE_HEIGHT,
                layoutOptions: {
                    'elk.portConstraints': 'FIXED_SIDE',
                    'elk.spacing.portsSurrounding': PORTS_SURROUNDING,
                    'elk.spacing.portPort': PORT_PORT_SPACING,
                },
                ports: buildElkPorts(
                    node.id,
                    nodeIdToIncomingEdges.get(node.id) ?? [],
                    nodeIdToOutgoingEdges.get(node.id) ?? []
                ),
            };
        }),
        edges: graph.edges.map((edge) => ({
            id: edge.id,
            sources: [outputPortId(edge.sourceNodeId, edge.id)],
            targets: [inputPortId(edge.targetNodeId, edge.id)],
        })),
    };
}

export async function layoutProcessElkGraph(graph: ProcessGraph): Promise<ElkNode> {
    return elk.layout(buildElkGraph(graph));
}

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

export function collectHandles(layoutedRoot: ElkNode): Map<string, ProcessEditorNodeHandle[]> {
    const nodeIdToHandles = new Map<string, ProcessEditorNodeHandle[]>();

    const visit = (node: ElkNode) => {
        const handles: ProcessEditorNodeHandle[] = [];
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
