import type { PipelineEdgeStats, PipelineGraph, PipelineGraphEdge, PipelineGraphIoLink } from './pipeline.types';

/** A connection is live when both rules are active, the input is used, and at least one candidate output is archived. */
export function isLiveIoLink(link: PipelineGraphIoLink): boolean {
    return (
        link.sourceRuleActive &&
        link.targetRuleActive &&
        !link.inputIgnored &&
        link.sourceCandidates.some((candidate) => candidate.shouldArchive)
    );
}

/** Participating automation counts + live vs all datatype connections on an edge. */
export function getEdgeStats(edge: PipelineGraphEdge): PipelineEdgeStats {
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

/** Restrict the graph to one rule group (nodes + edges entirely within that group). */
export function filterPipelineGraphByGroup(graph: PipelineGraph, groupId: string): PipelineGraph {
    const group = graph.groups.find((item) => item.id === groupId);
    if (!group) {
        return { nodes: [], edges: [], groups: [], listEntries: [] };
    }
    const ruleIdSet = new Set(group.ruleIds);
    const nodes = graph.nodes.filter((node) => ruleIdSet.has(node.ruleId));
    const nodeIds = new Set(nodes.map((node) => node.id));
    const edges = graph.edges.filter((edge) => nodeIds.has(edge.sourceNodeId) && nodeIds.has(edge.targetNodeId));
    return {
        nodes,
        edges,
        groups: [group],
        listEntries: [{ type: 'group', group }],
    };
}

/**
 * Ids of edges that close a cycle (DFS back edges). Every cycle in the graph
 * contains at least one of these edges.
 */
export function findCycleEdgeIds(edges: PipelineGraphEdge[]): Set<string> {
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
