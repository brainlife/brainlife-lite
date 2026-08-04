import {
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    INodeData,
    IPipelineAppNodeData,
    IPipelineNodeHandle,
} from '@/components/Flowchart/Flowchart.types';
import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.utils';
import { IApp } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import ELK, { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk.bundled.js';
import { Edge, Node, Position } from 'reactflow';
import {
    assignNodeLayers,
    collapsePipelineGraphGroups,
    findCycleEdgeIds,
    GROUP_NODE_ID_PREFIX,
    PipelineCanvasGraph,
    PipelineCanvasRuleNode,
    PipelineGraph,
} from './pipelineGraph';

/**
 * Collapse edges whose endpoints are more than this many layers apart (layerSpan > N).
 * Temporarily disabled — set back to 2 to restore long-span indicators.
 */
const LONG_SPAN_LAYER_THRESHOLD = Number.POSITIVE_INFINITY;

export const PIPELINE_EDGE_TYPE = 'PipelineEdge';
export const PIPELINE_GROUP_NODE_TYPE = 'PipelineGroupNode';

export type IPipelineGroupNodeData = INodeData & {
    groupId: string;
    groupName: string;
    ruleCount: number;
    activeCount: number;
    expanded: boolean;
    /** One handle per incident inter-group edge; positions come from ELK port layout */
    handles?: IPipelineNodeHandle[];
    onToggleExpanded?: () => void;
};

/** Layout footprint — title sits inside the node box above the donut */
export const APP_NODE_TITLE_HEIGHT = 88;
export const APP_NODE_WIDTH = Math.max(getWidth(ENodeType.TASK_OR_RULE), 280);
export const APP_NODE_HEIGHT = getHeight(ENodeType.TASK_OR_RULE) + APP_NODE_TITLE_HEIGHT;

export const GROUP_NODE_WIDTH = 520;
export const GROUP_NODE_HEIGHT = 340;

const elk = new ELK();

/** Distinct strokes so parallel/orthogonal edges stay readable */
const PIPELINE_EDGE_COLORS = [
    '#1565c0',
    '#2e7d32',
    '#6a1b9a',
    '#e65100',
    '#00838f',
    '#c62828',
    '#4527a0',
    '#558b2f',
    '#ad1457',
    '#00695c',
    '#ef6c00',
    '#283593',
];

function colorIndexForEdgeId(edgeId: string): number {
    let hash = 0;
    for (let i = 0; i < edgeId.length; i++) {
        hash = (hash * 31 + edgeId.charCodeAt(i)) >>> 0;
    }
    return hash % PIPELINE_EDGE_COLORS.length;
}

/** Sugiyama (layered) layout; expanded groups are nested compound nodes */
const SUGIYAMA_LAYOUT_OPTIONS: Record<string, string> = {
    'elk.algorithm': 'layered',
    'elk.direction': 'RIGHT',
    'elk.edgeRouting': 'ORTHOGONAL',
    'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
    'elk.layered.unnecessaryBendpoints': 'true',
    // Vertical spacing (same layer, for LEFT→RIGHT direction)
    'elk.spacing.nodeNode': '180',
    // Keep routed edges clear of node bodies
    'elk.spacing.edgeNode': '70',
    'elk.spacing.edgeEdge': '40',
    'elk.spacing.componentComponent': '180',
    // Horizontal spacing between layers
    'elk.layered.spacing.nodeNodeBetweenLayers': '260',
    'elk.layered.spacing.edgeNodeBetweenLayers': '80',
    'elk.layered.spacing.edgeEdgeBetweenLayers': '40',
    'elk.padding': '[top=48,left=48,bottom=48,right=48]',
};

function inputPortId(nodeId: string, edgeId: string): string {
    return `${nodeId}:in:${edgeId}`;
}

function outputPortId(nodeId: string, edgeId: string): string {
    return `${nodeId}:out:${edgeId}`;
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
            'elk.spacing.portsSurrounding': '[top=48,left=0,bottom=48,right=0]',
        },
        ports: buildElkPorts(id, incomingEdgeIds, outgoingEdgeIds),
    };
}

/** Drop bend points that fall inside an endpoint node so edges meet the border handles. */
function filterBendPointsOutsideNodes(
    bendPoints: { x: number; y: number }[],
    nodeBoundsById: Map<string, { x: number; y: number; width: number; height: number }>,
    sourceNodeId: string,
    targetNodeId: string
): { x: number; y: number }[] {
    const sourceBounds = nodeBoundsById.get(sourceNodeId);
    const targetBounds = nodeBoundsById.get(targetNodeId);
    if (!sourceBounds && !targetBounds) return bendPoints;

    const isInside = (
        point: { x: number; y: number },
        bounds: { x: number; y: number; width: number; height: number }
    ) =>
        point.x >= bounds.x &&
        point.x <= bounds.x + bounds.width &&
        point.y >= bounds.y &&
        point.y <= bounds.y + bounds.height;

    return bendPoints.filter((point) => {
        if (sourceBounds && isInside(point, sourceBounds)) return false;
        if (targetBounds && isInside(point, targetBounds)) return false;
        return true;
    });
}

/** Room inside an expanded group container for the header */
const GROUP_CONTAINER_PADDING = '[top=140,left=72,bottom=72,right=72]';

/** Horizontal gap between layers inside an expanded rule group (LEFT→RIGHT) */
const GROUP_NODE_NODE_BETWEEN_LAYERS = '360';

/** Vertical gap between nodes in the same layer inside an expanded rule group */
const GROUP_NODE_NODE_SPACING = '240';

function getRuleAppLabel(rule: IRule | undefined, appId: string): string {
    if (rule?.app && typeof rule.app === 'object' && rule.app.name) return rule.app.name;
    return appId;
}

/**
 * Collect orthogonal bend points from a laid-out ELK graph. Coordinates are
 * translated into root graph space (nested compound edges get parent offsets).
 * Start/end points are omitted — React Flow handle positions are used instead.
 */
function collectElkBendPointsByEdgeId(layoutedRoot: ElkNode): Map<string, { x: number; y: number }[]> {
    const bendPointsByEdgeId = new Map<string, { x: number; y: number }[]>();

    const visit = (node: ElkNode, offsetX: number, offsetY: number) => {
        ((node.edges || []) as ElkExtendedEdge[]).forEach((edge) => {
            const bendPoints: { x: number; y: number }[] = [];
            (edge.sections || []).forEach((section) => {
                (section.bendPoints || []).forEach((point) => {
                    bendPoints.push({ x: point.x + offsetX, y: point.y + offsetY });
                });
            });
            bendPointsByEdgeId.set(edge.id, bendPoints);
        });
        (node.children || []).forEach((child) => {
            visit(child, offsetX + (child.x ?? 0), offsetY + (child.y ?? 0));
        });
    };

    visit(layoutedRoot, 0, 0);
    return bendPointsByEdgeId;
}

/** Read laid-out port Y positions so React Flow handles match ELK's edge ordering */
function collectHandlesByNodeId(layoutedRoot: ElkNode): Map<string, IPipelineNodeHandle[]> {
    const handlesByNodeId = new Map<string, IPipelineNodeHandle[]>();

    const visit = (node: ElkNode) => {
        const handles: IPipelineNodeHandle[] = [];
        (node.ports ?? []).forEach((port) => {
            const isTarget = port.id.includes(':in:');
            const isSource = port.id.includes(':out:');
            if (!isTarget && !isSource) return;
            handles.push({
                id: port.id,
                type: isSource ? 'source' : 'target',
                top: (port.y ?? 0) + (port.height ?? 1) / 2,
            });
        });
        if (handles.length > 0) {
            handlesByNodeId.set(node.id, handles);
        }
        (node.children ?? []).forEach(visit);
    };

    visit(layoutedRoot);
    return handlesByNodeId;
}

function buildAppNodeData(
    rule: IRule,
    graphNode: PipelineCanvasRuleNode,
    handles: IPipelineAppNodeData['handles']
): IPipelineAppNodeData {
    if (!rule.app || typeof rule.app === 'string') {
        throw new Error('app is undefined');
    }
    const app = rule.app as IApp;
    const extraDatatypeTags = rule.extra_datatype_tags || {};
    return {
        ruleId: graphNode.ruleId,
        ruleIds: graphNode.ruleIds,
        appId: graphNode.appId,
        nodeType: ENodeType.TASK_OR_RULE,
        handles,
        config: {
            ...rule.config,
            _inputs: app.inputs.map((input) => {
                const extraTags = (extraDatatypeTags[input.id || ''] ?? []) as string[];
                return {
                    datatype: getId(input.datatype),
                    datatype_tags: [...(input.datatype_tags || []), ...extraTags],
                };
            }),
        } as ITaskConfig,
    };
}

function collectIncidentEdgeIds(canvasGraph: PipelineCanvasGraph): {
    incomingByNodeId: Map<string, string[]>;
    outgoingByNodeId: Map<string, string[]>;
} {
    const incomingByNodeId = new Map<string, string[]>();
    const outgoingByNodeId = new Map<string, string[]>();
    canvasGraph.edges.forEach((edge) => {
        const outgoing = outgoingByNodeId.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge.id);
        outgoingByNodeId.set(edge.sourceNodeId, outgoing);
        const incoming = incomingByNodeId.get(edge.targetNodeId) ?? [];
        incoming.push(edge.id);
        incomingByNodeId.set(edge.targetNodeId, incoming);
    });
    return { incomingByNodeId, outgoingByNodeId };
}

function buildElkGraph(canvasGraph: PipelineCanvasGraph): ElkNode {
    const containerGroupIds = new Set(canvasGraph.expandedGroups.map((group) => group.id));
    const containerIdByNodeId = new Map<string, string>();
    canvasGraph.ruleNodes.forEach((node) => {
        if (node.groupId && containerGroupIds.has(node.groupId)) {
            containerIdByNodeId.set(node.id, `${GROUP_NODE_ID_PREFIX}${node.groupId}`);
        }
    });

    const { incomingByNodeId, outgoingByNodeId } = collectIncidentEdgeIds(canvasGraph);
    const children: ElkNode[] = [];

    // Collapsed groups: leaf nodes with one port per incident inter-group edge
    canvasGraph.collapsedGroupNodes.forEach((groupNode) => {
        children.push(
            buildElkAppNode(
                groupNode.id,
                GROUP_NODE_WIDTH,
                GROUP_NODE_HEIGHT,
                incomingByNodeId.get(groupNode.id) ?? [],
                outgoingByNodeId.get(groupNode.id) ?? []
            )
        );
    });

    // ELK requires an edge to live in the lowest common ancestor of its endpoints:
    // edges within one expanded group belong to that compound node; inter-group edges
    // attach to group container ports at the root.
    const rootEdges: { id: string; sources: string[]; targets: string[] }[] = [];
    const edgesByContainerId = new Map<string, { id: string; sources: string[]; targets: string[] }[]>();
    canvasGraph.edges.forEach((edge) => {
        const elkEdge = {
            id: edge.id,
            sources: [outputPortId(edge.sourceNodeId, edge.id)],
            targets: [inputPortId(edge.targetNodeId, edge.id)],
        };
        const sourceContainerId = containerIdByNodeId.get(edge.sourceNodeId);
        const targetContainerId = containerIdByNodeId.get(edge.targetNodeId);
        if (sourceContainerId && sourceContainerId === targetContainerId) {
            const containerEdges = edgesByContainerId.get(sourceContainerId) ?? [];
            containerEdges.push(elkEdge);
            edgesByContainerId.set(sourceContainerId, containerEdges);
            return;
        }
        rootEdges.push(elkEdge);
    });

    canvasGraph.expandedGroups.forEach((group) => {
        const containerId = `${GROUP_NODE_ID_PREFIX}${group.id}`;
        children.push({
            id: containerId,
            layoutOptions: {
                'elk.portConstraints': 'FIXED_SIDE',
                'elk.padding': GROUP_CONTAINER_PADDING,
                'elk.layered.spacing.nodeNodeBetweenLayers': GROUP_NODE_NODE_BETWEEN_LAYERS,
                'elk.spacing.nodeNode': GROUP_NODE_NODE_SPACING,
                'elk.spacing.edgeNode': '70',
                'elk.layered.spacing.edgeNodeBetweenLayers': '80',
                // Keep west/east ports on the outer border, not inset by padding
                'elk.spacing.portsSurrounding': '[top=48,left=0,bottom=48,right=0]',
            },
            ports: buildElkPorts(
                containerId,
                incomingByNodeId.get(containerId) ?? [],
                outgoingByNodeId.get(containerId) ?? []
            ),
            children: canvasGraph.ruleNodes
                .filter((node) => node.groupId === group.id)
                .map((node) =>
                    buildElkAppNode(
                        node.id,
                        APP_NODE_WIDTH,
                        APP_NODE_HEIGHT,
                        incomingByNodeId.get(node.id) ?? [],
                        outgoingByNodeId.get(node.id) ?? []
                    )
                ),
            edges: edgesByContainerId.get(containerId) ?? [],
        });
    });

    return {
        id: 'root',
        layoutOptions: SUGIYAMA_LAYOUT_OPTIONS,
        children,
        edges: rootEdges,
    };
}

export type PipelineGraphToReactFlowOptions = {
    onToggleGroupExpanded?: (groupId: string) => void;
};

export async function pipelineGraphToReactFlow(
    graph: PipelineGraph,
    rulesById: Map<string, IRule>,
    expandedGroupIds: ReadonlySet<string>,
    options: PipelineGraphToReactFlowOptions = {}
): Promise<{ nodes: Node[]; edges: Edge<IEdgeData>[] }> {
    const { onToggleGroupExpanded } = options;
    const canvasGraph = collapsePipelineGraphGroups(graph, expandedGroupIds);
    if (
        canvasGraph.ruleNodes.length === 0 &&
        canvasGraph.collapsedGroupNodes.length === 0 &&
        canvasGraph.expandedGroups.length === 0
    ) {
        return { nodes: [], edges: [] };
    }

    // Drop edges that close a cycle — keep the drawn graph acyclic (inactive edges stay)
    const cycleEdgeIds = findCycleEdgeIds(canvasGraph.edges);
    const displayEdges = canvasGraph.edges.filter((edge) => !cycleEdgeIds.has(edge.id));
    const layoutGraph: PipelineCanvasGraph = { ...canvasGraph, edges: displayEdges };

    const layoutedElk = await elk.layout(buildElkGraph(layoutGraph));

    const rootChildren = layoutedElk.children ?? [];
    const rootPositionById = new Map(rootChildren.map((child) => [child.id, child]));
    // Positions of rule nodes nested inside expanded group containers (relative to the container)
    const nestedPositionById = new Map<string, { x: number; y: number }>();
    rootChildren.forEach((child) => {
        (child.children ?? []).forEach((nested) => {
            nestedPositionById.set(nested.id, { x: nested.x ?? 0, y: nested.y ?? 0 });
        });
    });

    const containerGroupIds = new Set(canvasGraph.expandedGroups.map((group) => group.id));
    // Count active rules, not canvas nodes (a canvas node can merge several rules)
    const activeCountByGroupId = new Map<string, number>();
    graph.nodes.forEach((node) => {
        if (!node.groupId || !node.active) return;
        activeCountByGroupId.set(node.groupId, (activeCountByGroupId.get(node.groupId) ?? 0) + 1);
    });

    const groupNameByCanvasId = new Map<string, string>();
    canvasGraph.collapsedGroupNodes.forEach((groupNode) => {
        groupNameByCanvasId.set(groupNode.id, groupNode.groupName);
    });
    canvasGraph.expandedGroups.forEach((group) => {
        groupNameByCanvasId.set(`${GROUP_NODE_ID_PREFIX}${group.id}`, group.name);
    });

    const nodes: Node[] = [];

    // Parents must come before their children in the React Flow nodes array
    canvasGraph.expandedGroups.forEach((group) => {
        const containerId = `${GROUP_NODE_ID_PREFIX}${group.id}`;
        const layouted = rootPositionById.get(containerId);
        if (!layouted) return;
        const data: IPipelineGroupNodeData = {
            nodeType: ENodeType.GROUP,
            groupId: group.id,
            groupName: group.name,
            ruleCount: group.ruleIds.length,
            activeCount: activeCountByGroupId.get(group.id) ?? 0,
            expanded: true,
            onToggleExpanded: onToggleGroupExpanded ? () => onToggleGroupExpanded(group.id) : undefined,
        };
        nodes.push({
            id: containerId,
            type: PIPELINE_GROUP_NODE_TYPE,
            data,
            position: { x: layouted.x ?? 0, y: layouted.y ?? 0 },
            style: { width: layouted.width ?? 0, height: layouted.height ?? 0, overflow: 'visible' },
            width: layouted.width ?? 0,
            height: layouted.height ?? 0,
            draggable: false,
            selectable: false,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    canvasGraph.collapsedGroupNodes.forEach((groupNode) => {
        const layouted = rootPositionById.get(groupNode.id);
        if (!layouted) return;
        const data: IPipelineGroupNodeData = {
            nodeType: ENodeType.GROUP,
            groupId: groupNode.groupId,
            groupName: groupNode.groupName,
            ruleCount: groupNode.ruleIds.length,
            activeCount: groupNode.activeCount,
            expanded: false,
            onToggleExpanded: onToggleGroupExpanded ? () => onToggleGroupExpanded(groupNode.groupId) : undefined,
        };
        nodes.push({
            id: groupNode.id,
            type: PIPELINE_GROUP_NODE_TYPE,
            data,
            position: { x: layouted.x ?? 0, y: layouted.y ?? 0 },
            width: GROUP_NODE_WIDTH,
            height: GROUP_NODE_HEIGHT,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    canvasGraph.ruleNodes.forEach((graphNode) => {
        const rule = rulesById.get(graphNode.ruleId);
        if (!rule) return;
        const isNested = !!graphNode.groupId && containerGroupIds.has(graphNode.groupId);
        const position = isNested ? nestedPositionById.get(graphNode.id) : rootPositionById.get(graphNode.id);
        if (!position) return;

        nodes.push({
            id: graphNode.id,
            type: FlowchartNodeType.PipelineAppNode,
            data: buildAppNodeData(rule, graphNode, undefined),
            position: { x: position.x ?? 0, y: position.y ?? 0 },
            parentNode: isNested ? `${GROUP_NODE_ID_PREFIX}${graphNode.groupId}` : undefined,
            width: APP_NODE_WIDTH,
            height: APP_NODE_HEIGHT,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    const layerByNodeId = assignNodeLayers(displayEdges);
    const bendPointsByEdgeId = collectElkBendPointsByEdgeId(layoutedElk);
    const handlesByNodeId = collectHandlesByNodeId(layoutedElk);
    const canvasNodeById = new Map(canvasGraph.ruleNodes.map((node) => [node.id, node]));

    // Root-graph bounds for filtering bend points that ELK placed inside compound nodes
    const rootBoundsByNodeId = new Map<string, { x: number; y: number; width: number; height: number }>();
    nodes.forEach((node) => {
        if (node.parentNode) return;
        rootBoundsByNodeId.set(node.id, {
            x: node.position.x,
            y: node.position.y,
            width: node.width ?? 0,
            height: node.height ?? 0,
        });
    });

    // Attach laid-out handle positions after the node stubs were created
    nodes.forEach((node) => {
        const handles = handlesByNodeId.get(node.id);
        if (!handles) return;
        if (node.type === FlowchartNodeType.PipelineAppNode || node.type === PIPELINE_GROUP_NODE_TYPE) {
            const nodeHeight = node.height ?? 0;
            // Keep handle centers on the visible node box (ELK can return ports slightly out of range)
            const clampedHandles = handles.map((handle) => ({
                ...handle,
                top: nodeHeight > 0 ? Math.min(Math.max(handle.top, 0), nodeHeight) : handle.top,
            }));
            node.data = { ...node.data, handles: clampedHandles };
        }
    });

    const edges: Edge<IEdgeData>[] = displayEdges.map((graphEdge) => {
        const colorIndex = colorIndexForEdgeId(graphEdge.id);
        const stroke = PIPELINE_EDGE_COLORS[colorIndex];
        const sourceLayer = layerByNodeId.get(graphEdge.sourceNodeId) ?? 0;
        const targetLayer = layerByNodeId.get(graphEdge.targetNodeId) ?? 0;
        const layerSpan = Math.max(0, targetLayer - sourceLayer);
        // TEMP: show every edge; long-span collapse/indicators are off
        const longSpan = layerSpan > LONG_SPAN_LAYER_THRESHOLD;
        const sourceCanvasNode = canvasNodeById.get(graphEdge.sourceNodeId);
        const targetCanvasNode = canvasNodeById.get(graphEdge.targetNodeId);
        const sourceRule = sourceCanvasNode ? rulesById.get(sourceCanvasNode.ruleId) : undefined;
        const targetRule = targetCanvasNode ? rulesById.get(targetCanvasNode.ruleId) : undefined;
        const sourceIsGroup = graphEdge.sourceNodeId.startsWith(GROUP_NODE_ID_PREFIX);
        const targetIsGroup = graphEdge.targetNodeId.startsWith(GROUP_NODE_ID_PREFIX);
        return {
            id: graphEdge.id,
            source: graphEdge.sourceNodeId,
            sourceHandle: outputPortId(graphEdge.sourceNodeId, graphEdge.id),
            target: graphEdge.targetNodeId,
            targetHandle: inputPortId(graphEdge.targetNodeId, graphEdge.id),
            data: {
                sourceId: graphEdge.sourceNodeId,
                sourceNodeType: sourceIsGroup ? ENodeType.GROUP : ENodeType.TASK_OR_RULE,
                targetId: graphEdge.targetNodeId,
                targetNodeType: targetIsGroup ? ENodeType.GROUP : ENodeType.TASK_OR_RULE,
                nodeType: ENodeType.EDGE,
                inactive: graphEdge.inactive,
                colorIndex,
                linkCount: graphEdge.mergedEdgeCount,
                layerSpan,
                longSpan,
                // Revealed state is toggled in the flowchart; default collapsed
                revealed: false,
                sourceLabel: sourceIsGroup
                    ? groupNameByCanvasId.get(graphEdge.sourceNodeId) ?? graphEdge.sourceNodeId
                    : getRuleAppLabel(sourceRule, sourceCanvasNode?.appId ?? graphEdge.sourceNodeId),
                targetLabel: targetIsGroup
                    ? groupNameByCanvasId.get(graphEdge.targetNodeId) ?? graphEdge.targetNodeId
                    : getRuleAppLabel(targetRule, targetCanvasNode?.appId ?? graphEdge.targetNodeId),
                bendPoints: filterBendPointsOutsideNodes(
                    bendPointsByEdgeId.get(graphEdge.id) ?? [],
                    rootBoundsByNodeId,
                    graphEdge.sourceNodeId,
                    graphEdge.targetNodeId
                ),
            },
            type: PIPELINE_EDGE_TYPE,
            style: {
                stroke: graphEdge.inactive ? '#9e9e9e' : stroke,
                strokeWidth: graphEdge.inactive ? 2 : 2.75,
                opacity: graphEdge.inactive ? 0.55 : 0.9,
                strokeDasharray: graphEdge.inactive ? '8 6' : undefined,
            },
        };
    });

    return {
        nodes,
        edges,
    };
}
