import {
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    IPipelineAppNodeData,
    IPipelineNodeHandle,
} from '@/components/Flowchart/Flowchart.types';
import { IApp } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import ELK, { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk.bundled.js';
import { Edge, Node, Position } from 'reactflow';
import { findCycleEdgeIds, getEdgeStats } from '../pipeline.helpers';
import type {
    PipelineCanvasGraph,
    PipelineCanvasGroupNode,
    PipelineCanvasAppNode,
    PipelineGraph,
    PipelineGraphEdge,
    PipelineGraphGroup,
    PipelineGraphNode,
} from '../pipeline.types';
import {
    APP_NODE_HEIGHT,
    APP_NODE_ID_PREFIX,
    APP_NODE_WIDTH,
    GROUP_NODE_HEIGHT,
    GROUP_NODE_ID_PREFIX,
    GROUP_NODE_WIDTH,
    IPipelineGroupNodeData,
    PIPELINE_EDGE_TYPE,
    PIPELINE_GROUP_NODE_TYPE,
    PipelineGraphToReactFlowOptions,
} from './usePipelineGraph.defs';

/**
 * Canvas node id for a rule: one node per app within a group (or among free-floating
 * ungrouped rules). Multiple rules that run the same app in the same scope share this id.
 */
export function canvasNodeIdForRule(_graph: PipelineGraph, ruleNode: PipelineGraphNode): string {
    const freeFloatingNode = !ruleNode.groupId;
    if (freeFloatingNode) {
        return `${APP_NODE_ID_PREFIX}${ruleNode.appId}`;
    }
    return `${APP_NODE_ID_PREFIX}${ruleNode.groupId}_${ruleNode.appId}`;
}

/** Canvas node id for a group container (collapsed leaf or expanded compound). */
export function canvasNodeIdForGroup(groupId: string): string {
    return `${GROUP_NODE_ID_PREFIX}${groupId}`;
}

function mergeCanvasEdge(
    edgeIdToEdge: Map<string, PipelineGraphEdge>,
    sourceNodeId: string,
    targetNodeId: string,
    edge: PipelineGraphEdge
) {
    if (sourceNodeId === targetNodeId) return;
    // One visual edge per canvas node pair; stats are derived from ioLinks.
    const edgeId = `${sourceNodeId}->${targetNodeId}`;
    const existing = edgeIdToEdge.get(edgeId);
    if (existing) {
        existing.ioLinks.push(...edge.ioLinks);
        return;
    }
    edgeIdToEdge.set(edgeId, {
        id: edgeId,
        sourceNodeId,
        targetNodeId,
        ioLinks: [...edge.ioLinks],
    });
}

/**
 * Two-level view of the pipeline: real rule groups are canvas containers (collapsed
 * super-nodes or expanded compounds). Free (ungrouped) rules are free-floating
 * app-merged nodes at the root. Inter-group edges endpoint on group containers;
 * edges involving free nodes attach to the free app node; intra-group edges appear
 * only when expanded.
 */
export function collapsePipelineGraphGroups(
    graph: PipelineGraph,
    expandedGroupIds: ReadonlySet<string>
): PipelineCanvasGraph {
    const isExpanded = (groupId: string) => expandedGroupIds.has(groupId);

    const getExpandedAndCollapsedGroups = (graph: PipelineGraph) => {
        const expandedGroupNodes: PipelineGraphGroup[] = [];
        const collapsedGroupNodes: PipelineCanvasGroupNode[] = [];
        graph.groups.forEach((group) => {
            if (isExpanded(group.id) && group.ruleIds.length > 0) {
                expandedGroupNodes.push(group);
            } else {
                collapsedGroupNodes.push({
                    id: canvasNodeIdForGroup(group.id),
                    groupId: group.id,
                    groupName: group.name,
                    ruleIds: group.ruleIds,
                    activeCount: 0,
                    color: group.color,
                });
            }
        });
        return { expandedGroupNodes, collapsedGroupNodes };
    };

    const getActiveCount = (graph: PipelineGraph) => {
        const groupNodeIdToActiveCount = new Map<string, number>();
        const ruleNodeIdToGroupId = new Map<string, string>();
        graph.nodes.forEach((node) => {
            // Rules in rule groups
            if (node.groupId) {
                ruleNodeIdToGroupId.set(node.id, node.groupId);
                if (node.active) {
                    const groupNodeId = canvasNodeIdForGroup(node.groupId);
                    groupNodeIdToActiveCount.set(groupNodeId, (groupNodeIdToActiveCount.get(groupNodeId) ?? 0) + 1);
                }
                if (!isExpanded(node.groupId)) return;
            }
        });
        return { groupNodeIdToActiveCount, ruleNodeIdToGroupId };
    };

    const graphNodesToCanvasNodes = (graph: PipelineGraph) => {
        const graphRuleNodeIdToCanvasNodeId = new Map<string, string>();
        const canvasNodeIdToGraphRuleNodes = new Map<string, PipelineCanvasAppNode>();

        graph.nodes.forEach((node) => {
            // convert all rules to canvas nodes and consolidate them into one node if they share the same app
            const canvasNodeId = canvasNodeIdForRule(graph, node);
            graphRuleNodeIdToCanvasNodeId.set(node.id, canvasNodeId);
            const existing = canvasNodeIdToGraphRuleNodes.get(canvasNodeId);
            if (existing) {
                existing.ruleIds.push(node.ruleId);
                existing.active = existing.active || node.active;
                return;
            }
            canvasNodeIdToGraphRuleNodes.set(canvasNodeId, {
                id: canvasNodeId,
                appId: node.appId,
                active: node.active,
                ruleIds: [node.ruleId],
                groupId: node.groupId,
                groupName: node.groupName,
            });
        });
        return { graphRuleNodeIdToCanvasNodeId, canvasNodeIdToGraphRuleNodes };
    };

    const { expandedGroupNodes, collapsedGroupNodes } = getExpandedAndCollapsedGroups(graph);
    const { groupNodeIdToActiveCount, ruleNodeIdToGroupId } = getActiveCount(graph);
    const { graphRuleNodeIdToCanvasNodeId, canvasNodeIdToGraphRuleNodes } = graphNodesToCanvasNodes(graph);

    collapsedGroupNodes.forEach((groupNode) => {
        groupNode.activeCount = groupNodeIdToActiveCount.get(groupNode.id) ?? 0;
    });

    const edgeIdToEdge = new Map<string, PipelineGraphEdge>();
    graph.edges.forEach((edge) => {
        const sourceGroupId = ruleNodeIdToGroupId.get(edge.sourceNodeId);
        const targetGroupId = ruleNodeIdToGroupId.get(edge.targetNodeId);

        if (sourceGroupId && targetGroupId && sourceGroupId === targetGroupId) {
            // Intra-group: only visible when the group is expanded
            if (!isExpanded(sourceGroupId)) return;
            const sourceNodeId = graphRuleNodeIdToCanvasNodeId.get(edge.sourceNodeId);
            const targetNodeId = graphRuleNodeIdToCanvasNodeId.get(edge.targetNodeId);
            if (!sourceNodeId || !targetNodeId) return;
            mergeCanvasEdge(edgeIdToEdge, sourceNodeId, targetNodeId, edge);
            return;
        }

        // Free nodes attach to their app-merged canvas node; grouped endpoints use the group container
        const sourceNodeId = sourceGroupId
            ? canvasNodeIdForGroup(sourceGroupId)
            : graphRuleNodeIdToCanvasNodeId.get(edge.sourceNodeId);
        const targetNodeId = targetGroupId
            ? canvasNodeIdForGroup(targetGroupId)
            : graphRuleNodeIdToCanvasNodeId.get(edge.targetNodeId);
        if (!sourceNodeId || !targetNodeId) return;
        mergeCanvasEdge(edgeIdToEdge, sourceNodeId, targetNodeId, edge);
    });

    return {
        ruleNodes: [...canvasNodeIdToGraphRuleNodes.values()],
        collapsedGroupNodes,
        expandedGroupNodes: expandedGroupNodes,
        edges: [...edgeIdToEdge.values()],
    };
}

/** Gap between ports on the same side — keep in sync on app nodes and group containers */
const PORT_PORT_SPACING = '96';
const PORTS_SURROUNDING = '[top=40,left=0,bottom=40,right=0]';

/** Floor for expanded group containers so header text isn't clipped with few child nodes */
const EXPANDED_GROUP_MIN_WIDTH = 560;
const EXPANDED_GROUP_MIN_HEIGHT = 520;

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
            // Spread fan-in/fan-out ports so parallel edges (and their labels) don't stack
            'elk.spacing.portsSurrounding': PORTS_SURROUNDING,
            'elk.spacing.portPort': PORT_PORT_SPACING,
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
    graphNode: PipelineCanvasAppNode,
    handles: IPipelineAppNodeData['handles']
): IPipelineAppNodeData {
    if (!rule.app || typeof rule.app === 'string') {
        throw new Error('app is undefined');
    }
    const app = rule.app as IApp;
    const extraDatatypeTags = rule.extra_datatype_tags || {};
    const primaryRuleId = graphNode.ruleIds[0];
    return {
        ruleId: primaryRuleId,
        ruleIds: graphNode.ruleIds,
        appId: graphNode.appId,
        active: graphNode.active,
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
    const containerGroupIds = new Set(canvasGraph.expandedGroupNodes.map((group) => group.id));
    const containerIdByNodeId = new Map<string, string>();
    canvasGraph.ruleNodes.forEach((node) => {
        if (node.groupId && containerGroupIds.has(node.groupId)) {
            containerIdByNodeId.set(node.id, canvasNodeIdForGroup(node.groupId));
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

    // Free-floating ungrouped rules: root-level app nodes (merged one per app)
    canvasGraph.ruleNodes.forEach((node) => {
        if (node.groupId && containerGroupIds.has(node.groupId)) return;
        children.push(
            buildElkAppNode(
                node.id,
                APP_NODE_WIDTH,
                APP_NODE_HEIGHT,
                incomingByNodeId.get(node.id) ?? [],
                outgoingByNodeId.get(node.id) ?? []
            )
        );
    });

    // ELK requires an edge to live in the lowest common ancestor of its endpoints:
    // edges within one expanded group belong to that compound node; inter-group / free
    // edges attach at the root.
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

    canvasGraph.expandedGroupNodes.forEach((group) => {
        const containerId = canvasNodeIdForGroup(group.id);
        children.push({
            id: containerId,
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
        canvasGraph.expandedGroupNodes.length === 0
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

    const containerGroupIds = new Set(canvasGraph.expandedGroupNodes.map((group) => group.id));
    // Count active rules, not canvas nodes (a canvas node can merge several rules)
    const activeCountByGroupId = new Map<string, number>();
    graph.nodes.forEach((node) => {
        if (!node.groupId || !node.active) return;
        activeCountByGroupId.set(node.groupId, (activeCountByGroupId.get(node.groupId) ?? 0) + 1);
    });

    const nodes: Node[] = [];

    // Parents must come before their children in the React Flow nodes array
    canvasGraph.expandedGroupNodes.forEach((group) => {
        const containerId = canvasNodeIdForGroup(group.id);
        const layouted = rootPositionById.get(containerId);
        if (!layouted) return;
        const data: IPipelineGroupNodeData = {
            nodeType: ENodeType.GROUP,
            groupId: group.id,
            groupName: group.name,
            ruleCount: group.ruleIds.length,
            activeCount: activeCountByGroupId.get(group.id) ?? 0,
            expanded: true,
            color: group.color,
            onToggleExpanded: onToggleGroupExpanded ? () => onToggleGroupExpanded(group.id) : undefined,
        };
        const width = Math.max(layouted.width ?? 0, EXPANDED_GROUP_MIN_WIDTH);
        const height = Math.max(layouted.height ?? 0, EXPANDED_GROUP_MIN_HEIGHT);
        nodes.push({
            id: containerId,
            type: PIPELINE_GROUP_NODE_TYPE,
            data,
            position: { x: layouted.x ?? 0, y: layouted.y ?? 0 },
            style: {
                width,
                height,
                minWidth: EXPANDED_GROUP_MIN_WIDTH,
                minHeight: EXPANDED_GROUP_MIN_HEIGHT,
                overflow: 'visible',
            },
            width,
            height,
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
            color: groupNode.color,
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
        const rule = rulesById.get(graphNode.ruleIds[0]);
        if (!rule) return;
        const isNested = !!graphNode.groupId && containerGroupIds.has(graphNode.groupId);
        const position = isNested ? nestedPositionById.get(graphNode.id) : rootPositionById.get(graphNode.id);
        if (!position) return;

        nodes.push({
            id: graphNode.id,
            type: FlowchartNodeType.PipelineAppNode,
            data: buildAppNodeData(rule, graphNode, undefined),
            position: { x: position.x ?? 0, y: position.y ?? 0 },
            parentNode: isNested && graphNode.groupId ? canvasNodeIdForGroup(graphNode.groupId) : undefined,
            width: APP_NODE_WIDTH,
            height: APP_NODE_HEIGHT,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    const bendPointsByEdgeId = collectElkBendPointsByEdgeId(layoutedElk);
    const handlesByNodeId = collectHandlesByNodeId(layoutedElk);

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
        const sourceIsGroup = graphEdge.sourceNodeId.startsWith(GROUP_NODE_ID_PREFIX);
        const targetIsGroup = graphEdge.targetNodeId.startsWith(GROUP_NODE_ID_PREFIX);
        const { activeRuleCount, ruleCount, liveConnectionCount, connectionCount } = getEdgeStats(graphEdge);
        const hasLiveConnection = liveConnectionCount > 0;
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
                activeRuleCount,
                ruleCount,
                liveConnectionCount,
                connectionCount,
                colorIndex,
                affectedByDatatypeTagsPass: graphEdge.ioLinks.some((link) =>
                    link.sourceCandidates.some((candidate) => !!candidate.datatypeTagsPass)
                ),
                bendPoints: filterBendPointsOutsideNodes(
                    bendPointsByEdgeId.get(graphEdge.id) ?? [],
                    rootBoundsByNodeId,
                    graphEdge.sourceNodeId,
                    graphEdge.targetNodeId
                ),
            },
            type: PIPELINE_EDGE_TYPE,
            style: {
                stroke: hasLiveConnection ? stroke : '#9e9e9e',
                strokeWidth: hasLiveConnection ? 2.75 : 2,
                opacity: hasLiveConnection ? 0.9 : 0.55,
                strokeDasharray: hasLiveConnection ? undefined : '8 6',
            },
        };
    });

    return {
        nodes,
        edges,
    };
}
