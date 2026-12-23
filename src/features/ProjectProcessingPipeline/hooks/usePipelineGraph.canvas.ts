import { IRule } from '@/domains/rule/Rule.model';
import type { ElkNode } from 'elkjs/lib/elk.bundled.js';
import { Edge, Node, Position, type SetCenter } from 'reactflow';
import type {
    IPipelineAppNodeData,
    IPipelineEdgeData,
    IPipelineGroupNodeData,
    PipelineCanvasAppNode,
    PipelineCanvasGraph,
    PipelineCanvasGroupNode,
    PipelineEdgeStats,
    PipelineGraph,
    PipelineGraphEdge,
    PipelineGraphIoLink,
    PipelineGraphNode,
} from '@/domains/pipeline/PipelineGraph.model';
import {
    APP_NODE_HEIGHT,
    APP_NODE_WIDTH,
    GROUP_NODE_HEIGHT,
    GROUP_NODE_WIDTH,
    PIPELINE_APP_NODE_TYPE,
    PIPELINE_EDGE_TYPE,
    PIPELINE_GROUP_NODE_TYPE,
    PipelineGraphToCanvasOptions,
    getCanvasNodeGroupId,
    getCanvasNodeRuleId,
} from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.defs';
import {
    EXPANDED_GROUP_MIN_HEIGHT,
    EXPANDED_GROUP_MIN_WIDTH,
    collectElkBendPoints,
    collectHandles,
    inputPortId,
    layoutElkGraph,
    outputPortId,
} from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.elk';

/** A connection is live when both rules are active, the input is used, and at least one candidate output is archived. */
function isLiveIoLink(link: PipelineGraphIoLink): boolean {
    return (
        link.sourceRuleActive &&
        link.targetRuleActive &&
        !link.inputIgnored &&
        link.sourceCandidates.some((candidate) => candidate.shouldArchive)
    );
}

/** Participating automation counts + live vs all datatype connections on an edge. */
function getEdgeStats(edge: PipelineGraphEdge): PipelineEdgeStats {
    const ruleActiveById = new Map<string, boolean>();
    let liveConnectionCount = 0;

    edge.ioLinks.forEach((link) => {
        ruleActiveById.set(link.sourceRuleId, link.sourceRuleActive);
        ruleActiveById.set(link.targetRuleId, link.targetRuleActive);
        if (isLiveIoLink(link)) liveConnectionCount += 1;
    });

    let activeRuleCount = 0;
    ruleActiveById.forEach((active) => {
        if (active) activeRuleCount += 1;
    });

    return {
        activeRuleCount,
        ruleCount: ruleActiveById.size,
        liveConnectionCount,
        connectionCount: edge.ioLinks.length,
    };
}

/**
 * Ids of edges that close a cycle (DFS back edges). Every cycle in the graph
 * contains at least one of these edges.
 */
function findCycleEdgeIds(edges: PipelineGraphEdge[]): Set<string> {
    // find all nodes in the graph connected by edges.
    // map each node to its outgoing edges.
    const nodeIdToOutgoing = new Map<string, PipelineGraphEdge[]>();
    const nodeIds = new Set<string>();
    edges.forEach((edge) => {
        const outgoing = nodeIdToOutgoing.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge);
        nodeIdToOutgoing.set(edge.sourceNodeId, outgoing);
        nodeIds.add(edge.sourceNodeId);
        nodeIds.add(edge.targetNodeId);
    });

    const visited = new Set<string>();
    const onStack = new Set<string>();
    const cycleEdgeIds = new Set<string>();

    function visit(nodeId: string) {
        visited.add(nodeId);
        onStack.add(nodeId);
        (nodeIdToOutgoing.get(nodeId) ?? []).forEach((edge) => {
            if (onStack.has(edge.targetNodeId)) {
                cycleEdgeIds.add(edge.id);
            } else if (!visited.has(edge.targetNodeId)) {
                visit(edge.targetNodeId);
            }
        });
        onStack.delete(nodeId);
    }

    nodeIds.forEach((nodeId) => {
        if (!visited.has(nodeId)) visit(nodeId);
    });

    return cycleEdgeIds;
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
 * This function builds the canvas graph from the pipeline graph.
 * It aggregates rules that use the same underlying app into a single canvas node.
 * It does this at the top level (free floating app nodes) and within group containers.
 *
 * This function also aggregates the edges between the canvas nodes. If there are multiple edges
 * between the same source and target canvas nodes, it aggregates them into a single canvas edge.
 * It also connects edges from node to group container nodes, from group container nodes to other group container nodes,
 * and it connects nodes within containers themselves.
 */
export function buildAndAggregateCanvasGraph(
    graph: PipelineGraph,
    expandedGroupIds: ReadonlySet<string>
): PipelineCanvasGraph {
    const isExpanded = (groupId: string) => expandedGroupIds.has(groupId);

    const canvasGroupNodeIdToActiveCount = new Map<string, number>();
    const nodeIdToGroupId = new Map<string, string>();
    const nodeIdToCanvasNode = new Map<string, string>();
    const canvasNodeIdToCanvasNode = new Map<string, PipelineCanvasAppNode>();

    const consolidateGraphNodesToAppNodes = (node: PipelineGraphNode) => {
        const canvasNodeId = getCanvasNodeRuleId(node);
        nodeIdToCanvasNode.set(node.id, canvasNodeId);
        const existing = canvasNodeIdToCanvasNode.get(canvasNodeId);
        if (existing) {
            existing.ruleIds.push(node.ruleId);
            existing.active = existing.active || node.active;
            return;
        }
        canvasNodeIdToCanvasNode.set(canvasNodeId, {
            id: canvasNodeId,
            appId: node.appId,
            active: node.active,
            ruleIds: [node.ruleId],
            groupId: node.groupId,
            groupName: node.groupName,
        });
    };

    graph.nodes.forEach((node) => {
        if (node.groupId) {
            nodeIdToGroupId.set(node.id, node.groupId);
            if (node.active) {
                const canvasGroupNodeId = getCanvasNodeGroupId(node.groupId);
                canvasGroupNodeIdToActiveCount.set(
                    canvasGroupNodeId,
                    (canvasGroupNodeIdToActiveCount.get(canvasGroupNodeId) ?? 0) + 1
                );
            }
            if (!isExpanded(node.groupId)) return;
        }
        consolidateGraphNodesToAppNodes(node);
    });

    const expandedGroupNodes: PipelineCanvasGroupNode[] = [];
    const collapsedGroupNodes: PipelineCanvasGroupNode[] = [];
    graph.groups.forEach((group) => {
        const canvasGroupNode: PipelineCanvasGroupNode = {
            id: getCanvasNodeGroupId(group.id),
            groupId: group.id,
            groupName: group.name,
            ruleIds: group.ruleIds,
            activeCount: canvasGroupNodeIdToActiveCount.get(getCanvasNodeGroupId(group.id)) ?? 0,
            color: group.color,
        };
        if (isExpanded(group.id) && group.ruleIds.length > 0) {
            expandedGroupNodes.push(canvasGroupNode);
        } else {
            collapsedGroupNodes.push(canvasGroupNode);
        }
    });

    const edgeIdToEdge = new Map<string, PipelineGraphEdge>();
    graph.edges.forEach((edge) => {
        const sourceGroupId = nodeIdToGroupId.get(edge.sourceNodeId);
        const targetGroupId = nodeIdToGroupId.get(edge.targetNodeId);

        const sourceIsGroup = !!sourceGroupId;
        const targetIsGroup = !!targetGroupId;

        if (sourceIsGroup && targetIsGroup && sourceGroupId === targetGroupId) {
            // Intra-group: only visible when the group is expanded
            if (!isExpanded(sourceGroupId)) return;
            const sourceNodeId = nodeIdToCanvasNode.get(edge.sourceNodeId);
            const targetNodeId = nodeIdToCanvasNode.get(edge.targetNodeId);
            if (!sourceNodeId || !targetNodeId) return;
            mergeCanvasEdge(edgeIdToEdge, sourceNodeId, targetNodeId, edge);
            return;
        }

        // Free nodes attach to their app-merged canvas node; grouped endpoints use the group container
        const sourceNodeId = sourceIsGroup
            ? getCanvasNodeGroupId(sourceGroupId)
            : nodeIdToCanvasNode.get(edge.sourceNodeId);
        const targetNodeId = targetIsGroup
            ? getCanvasNodeGroupId(targetGroupId)
            : nodeIdToCanvasNode.get(edge.targetNodeId);
        if (!sourceNodeId || !targetNodeId) return;
        mergeCanvasEdge(edgeIdToEdge, sourceNodeId, targetNodeId, edge);
    });

    return {
        canvasNodes: [...canvasNodeIdToCanvasNode.values()],
        collapsedGroupNodes,
        expandedGroupNodes,
        canvasEdges: [...edgeIdToEdge.values()],
    };
}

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

function buildAppNodeData(
    rule: IRule,
    graphNode: PipelineCanvasAppNode,
    handles: IPipelineAppNodeData['handles']
): IPipelineAppNodeData {
    if (!rule.app || typeof rule.app === 'string') {
        throw new Error('app is undefined');
    }
    return {
        ruleIds: graphNode.ruleIds,
        appId: graphNode.appId,
        groupId: graphNode.groupId,
        active: graphNode.active,
        handles,
    };
}

function getCanvasNodes(
    canvasGraph: PipelineCanvasGraph,
    layoutedElkGraph: ElkNode,
    rulesById: Map<string, IRule>,
    onToggleGroupExpanded?: PipelineGraphToCanvasOptions['onToggleGroupExpanded']
): Node[] {
    const rootChildren = layoutedElkGraph.children ?? [];
    const nodeIdToRootPosition = new Map(rootChildren.map((child) => [child.id, child]));
    // Positions of rule nodes nested inside expanded group containers (relative to the container)
    const nodeIdToNestedPosition = new Map<string, { x: number; y: number }>();
    rootChildren.forEach((child) => {
        (child.children ?? []).forEach((nested) => {
            nodeIdToNestedPosition.set(nested.id, { x: nested.x ?? 0, y: nested.y ?? 0 });
        });
    });

    const containerGroupIds = new Set(canvasGraph.expandedGroupNodes.map((group) => group.groupId));
    const nodes: Node[] = [];

    // Parents must come before their children in the React Flow nodes array
    canvasGraph.expandedGroupNodes.forEach((group) => {
        const layouted = nodeIdToRootPosition.get(group.id);
        if (!layouted) return;
        const data: IPipelineGroupNodeData = {
            groupId: group.groupId,
            groupName: group.groupName,
            ruleCount: group.ruleIds.length,
            activeCount: group.activeCount,
            expanded: true,
            color: group.color,
            onToggleExpanded: onToggleGroupExpanded ? () => onToggleGroupExpanded(group.groupId) : undefined,
        };
        const width = Math.max(layouted.width ?? 0, EXPANDED_GROUP_MIN_WIDTH);
        const height = Math.max(layouted.height ?? 0, EXPANDED_GROUP_MIN_HEIGHT);
        nodes.push({
            id: group.id,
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
        const layouted = nodeIdToRootPosition.get(groupNode.id);
        if (!layouted) return;
        const data: IPipelineGroupNodeData = {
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
            draggable: false,
            selectable: false,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    canvasGraph.canvasNodes.forEach((graphNode) => {
        const rule = rulesById.get(graphNode.ruleIds[0]);
        if (!rule) return;
        const isNested = !!graphNode.groupId && containerGroupIds.has(graphNode.groupId);
        const position = isNested ? nodeIdToNestedPosition.get(graphNode.id) : nodeIdToRootPosition.get(graphNode.id);
        if (!position) return;

        nodes.push({
            id: graphNode.id,
            type: PIPELINE_APP_NODE_TYPE,
            data: buildAppNodeData(rule, graphNode, undefined),
            position: { x: position.x ?? 0, y: position.y ?? 0 },
            parentId: isNested && graphNode.groupId ? getCanvasNodeGroupId(graphNode.groupId) : undefined,
            width: APP_NODE_WIDTH,
            height: APP_NODE_HEIGHT,
            sourcePosition: Position.Right,
            targetPosition: Position.Left,
        });
    });

    // Attach laid-out handle positions after the node stubs were created
    const nodeIdToHandles = collectHandles(layoutedElkGraph);
    nodes.forEach((node) => {
        const handles = nodeIdToHandles.get(node.id);
        if (!handles) return;
        node.data = { ...(node.data as IPipelineAppNodeData | IPipelineGroupNodeData), handles };
    });

    return nodes;
}

function getCanvasEdges(canvasEdges: PipelineGraphEdge[], layoutedElk: ElkNode): Edge<IPipelineEdgeData>[] {
    const edgeIdToBendPoints = collectElkBendPoints(layoutedElk);

    return canvasEdges.map((graphEdge) => {
        const colorIndex = colorIndexForEdgeId(graphEdge.id);
        const stroke = PIPELINE_EDGE_COLORS[colorIndex];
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
                targetId: graphEdge.targetNodeId,
                activeRuleCount,
                ruleCount,
                liveConnectionCount,
                connectionCount,
                bendPoints: edgeIdToBendPoints.get(graphEdge.id) ?? [],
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
}

export async function pipelineGraphToCanvas(
    graph: PipelineGraph,
    rulesById: Map<string, IRule>,
    expandedGroupIds: ReadonlySet<string>,
    options: PipelineGraphToCanvasOptions = {}
): Promise<{ nodes: Node[]; edges: Edge<IPipelineEdgeData>[] }> {
    const { onToggleGroupExpanded } = options;
    const canvasGraph = buildAndAggregateCanvasGraph(graph, expandedGroupIds);
    if (
        canvasGraph.canvasNodes.length === 0 &&
        canvasGraph.collapsedGroupNodes.length === 0 &&
        canvasGraph.expandedGroupNodes.length === 0
    ) {
        return { nodes: [], edges: [] };
    }

    // Drop edges that close a cycle — keep the drawn graph acyclic (inactive edges stay)
    const cycleEdgeIds = findCycleEdgeIds(canvasGraph.canvasEdges);
    const edgesWithoutCycles = canvasGraph.canvasEdges.filter((edge) => !cycleEdgeIds.has(edge.id));
    const layoutedElkGraph = await layoutElkGraph({ ...canvasGraph, canvasEdges: edgesWithoutCycles });

    const nodes = getCanvasNodes(canvasGraph, layoutedElkGraph, rulesById, onToggleGroupExpanded);
    const edges = getCanvasEdges(edgesWithoutCycles, layoutedElkGraph);
    return { nodes, edges };
}

/**
 * Absolute flow coordinates (top-left) for a canvas node. Nested nodes store
 * parent-relative `position`; prefer RF's `positionAbsolute` when present.
 */
export function getNodeAbsolutePosition(
    nodeId: string,
    getNode: (id: string) => Node | undefined
): { x: number; y: number } | null {
    const node = getNode(nodeId);
    if (!node) return null;

    if (node.positionAbsolute) {
        return { x: node.positionAbsolute.x, y: node.positionAbsolute.y };
    }

    let x = node.position.x;
    let y = node.position.y;
    let parentId: string | undefined = node.parentId;
    while (parentId) {
        const parent = getNode(parentId);
        if (!parent) break;
        x += parent.position.x;
        y += parent.position.y;
        parentId = parent.parentId;
    }
    return { x, y };
}

/**
 * Centers the viewport on a canvas node.
 * @returns false if the node is not in the React Flow instance yet
 */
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
        zoom: 0.6,
        duration: 500,
    });
    return true;
}
