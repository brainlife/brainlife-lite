import { IApp } from '@/models/App.model';
import { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem, IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import { datatypesAreCompatible, tagsMatch } from '@/utils/Datatype.helpers';

export type PipelineGraphNode = {
    id: string;
    ruleId: string;
    appId: string;
    active: boolean;
    groupId?: string;
    groupName?: string;
};

export type PipelineGraphIoLink = {
    sourceOutputId: string;
    targetInputId: string;
    datatypeId: string;
    datatypeTags: string[];
};

export type PipelineGraphEdge = {
    id: string;
    sourceNodeId: string;
    targetNodeId: string;
    ioLinks: PipelineGraphIoLink[];
    /** True when either endpoint is inactive */
    inactive: boolean;
    /** Number of rule→rule edges merged into this edge (set when groups are collapsed) */
    mergedEdgeCount?: number;
};

export type PipelineGraphGroup = {
    id: string;
    name: string;
    ruleIds: string[];
};

export type PipelineGraph = {
    nodes: PipelineGraphNode[];
    edges: PipelineGraphEdge[];
    groups: PipelineGraphGroup[];
};

const UNGROUPED_ID = '__ungrouped__';
const UNGROUPED_NAME = 'Ungrouped';

function getRuleOutputTags(rule: IRule, outputId: string | undefined, datatypeTagsPass: string | undefined): string[] {
    const app = rule.app as IApp;
    const output = app.outputs.find((item) => item.id === outputId);
    const baseTags = output?.datatype_tags || [];
    if (!datatypeTagsPass) return [...baseTags];
    const passTags = (rule.extra_datatype_tags?.[datatypeTagsPass] || []) as string[];
    return [...baseTags, ...passTags];
}

function getRuleInputTags(rule: IRule, inputId: string): string[] {
    const app = rule.app as IApp;
    const input = app.inputs.find((item) => item.id === inputId);
    const extraTags = (rule.extra_datatype_tags?.[inputId] || []) as string[];
    return [...extraTags, ...(input?.datatype_tags || [])];
}

/**
 * Reads group membership from `project.pipelines`. The rule ids stored there go
 * stale when rules are copied or recreated (the new `_id`s are never written back
 * into the group's items), so a group referencing only dead ids would otherwise
 * vanish and its live successors would pile into "Ungrouped".
 *
 * To repair that drift we derive each group's session identity from every rule it
 * references — including removed rules, which are still present in the fetched
 * data — and adopt unclaimed live rules whose `session_match` points at exactly
 * one group.
 */
function collectGroupsAndMembership(
    pipelines: IProjectPipeline | undefined,
    liveRules: IRule[],
    rulesById: Map<string, IRule>
): { groups: PipelineGraphGroup[]; groupByRuleId: Map<string, { groupId: string; groupName: string }> } {
    const groupByRuleId = new Map<string, { groupId: string; groupName: string }>();
    const liveRuleIds = new Set(liveRules.map((rule) => rule._id as string));

    type GroupDraft = PipelineGraphGroup & { sessionKeys: Set<string> };
    const groupDrafts: GroupDraft[] = [];
    const usedGroupIds = new Set<string>();

    (pipelines?.items || []).forEach((item, index) => {
        if (item.type !== 'group') return;
        const group = item as IProjectPipelineGroup;
        // Legacy Math.random() group ids are not unique in real data (duplicated
        // groups keep the same id), and duplicate ids would merge distinct groups
        // into one canvas node — suffix collisions to keep every group separate.
        const rawGroupId = group.id || `group-${index}`;
        const groupId = usedGroupIds.has(rawGroupId) ? `${rawGroupId}-${index}` : rawGroupId;
        usedGroupIds.add(groupId);
        const draft: GroupDraft = {
            id: groupId,
            name: group.name || `Group ${index + 1}`,
            ruleIds: [],
            sessionKeys: new Set(),
        };
        (group.items || []).forEach((groupItem) => {
            const ruleId = (groupItem as IProjectPipelineGroupItem).ruleId;
            if (!ruleId) return;
            // Even a removed rule reveals which session the group was built around
            const referencedRule = rulesById.get(ruleId);
            if (referencedRule) draft.sessionKeys.add(referencedRule.session_match ?? '');
            if (!liveRuleIds.has(ruleId) || groupByRuleId.has(ruleId)) return;
            draft.ruleIds.push(ruleId);
            groupByRuleId.set(ruleId, { groupId: draft.id, groupName: draft.name });
        });
        groupDrafts.push(draft);
    });

    // Adopt live rules no group claims by id into the single group whose
    // referenced rules share their session_match (null marks an ambiguous key
    // claimed by several groups — those rules stay ungrouped).
    const draftBySessionKey = new Map<string, GroupDraft | null>();
    groupDrafts.forEach((draft) => {
        draft.sessionKeys.forEach((sessionKey) => {
            draftBySessionKey.set(sessionKey, draftBySessionKey.has(sessionKey) ? null : draft);
        });
    });

    liveRules.forEach((rule) => {
        const ruleId = rule._id as string;
        if (groupByRuleId.has(ruleId)) return;
        const draft = draftBySessionKey.get(rule.session_match ?? '');
        if (!draft) return;
        draft.ruleIds.push(ruleId);
        groupByRuleId.set(ruleId, { groupId: draft.id, groupName: draft.name });
    });

    const groups: PipelineGraphGroup[] = groupDrafts
        .filter((draft) => draft.ruleIds.length > 0)
        .map(({ id, name, ruleIds }) => ({ id, name, ruleIds }));

    const ungroupedRuleIds = [...liveRuleIds].filter((ruleId) => !groupByRuleId.has(ruleId));
    if (ungroupedRuleIds.length > 0) {
        ungroupedRuleIds.forEach((ruleId) => {
            groupByRuleId.set(ruleId, { groupId: UNGROUPED_ID, groupName: UNGROUPED_NAME });
        });
        groups.push({ id: UNGROUPED_ID, name: UNGROUPED_NAME, ruleIds: ungroupedRuleIds });
    }

    return { groups, groupByRuleId };
}

function findIoLinksBetweenRules(sourceRule: IRule, targetRule: IRule): PipelineGraphIoLink[] {
    if (!sourceRule.app || typeof sourceRule.app === 'string') {
        throw new Error('app is undefined');
    }
    if (!targetRule.app || typeof targetRule.app === 'string') {
        throw new Error('app is undefined');
    }

    const sourceApp = sourceRule.app;
    const targetApp = targetRule.app;
    const inputSelection = targetRule.input_selection || {};
    const links: PipelineGraphIoLink[] = [];

    sourceApp.outputs.forEach((output) => {
        if (!output.id) return;
        // Output isn't archived — no dataset is produced, so no downstream edges
        if (!sourceRule.archive?.[output.id]?.do) return;
        const outputDatatypeId = getId(output.datatype);
        if (!outputDatatypeId) return;
        const outputTags = getRuleOutputTags(sourceRule, output.id, output.datatype_tags_pass ?? undefined);
        // Dataset tags the produced data would be archived with — used by rule matching
        const producedDatasetTags = sourceRule.output_tags?.[output.id] || [];

        targetApp.inputs.forEach((input) => {
            if (!input.id) return;
            if (inputSelection[input.id] === 'ignore') return;
            // Input is sourced from another project — no local edge
            if (targetRule.input_project_override?.[input.id]) return;

            const inputTags = getRuleInputTags(targetRule, input.id);
            if (
                !datatypesAreCompatible(
                    { datatype: input.datatype, datatypeTags: inputTags },
                    { datatype: output.datatype, datatypeTags: outputTags },
                    false
                )
            ) {
                return;
            }

            // Rules match datasets by regular tags too: the target's input_tags must be
            // satisfied by the tags the source rule archives its output with. No
            // input_tags means the rule accepts any dataset of that datatype.
            const requiredDatasetTags = targetRule.input_tags?.[input.id] || [];
            if (!tagsMatch(requiredDatasetTags, producedDatasetTags, false)) return;

            links.push({
                sourceOutputId: output.id as string,
                targetInputId: input.id,
                datatypeId: outputDatatypeId,
                datatypeTags: outputTags,
            });
        });
    });

    return links;
}

export function buildPipelineGraph(rules: IRule[], pipelines?: IProjectPipeline): PipelineGraph {
    const liveRules = rules.filter((rule) => !rule.removed && rule._id);
    // Includes removed rules on purpose: stale group references resolve against them
    const rulesById = new Map(rules.filter((rule) => rule._id).map((rule) => [rule._id as string, rule]));
    const { groups, groupByRuleId } = collectGroupsAndMembership(pipelines, liveRules, rulesById);

    const nodes: PipelineGraphNode[] = liveRules.map((rule) => {
        if (!rule.app || typeof rule.app === 'string') {
            throw new Error('app is undefined');
        }
        const ruleId = rule._id as string;
        const membership = groupByRuleId.get(ruleId);
        return {
            id: ruleId,
            ruleId,
            appId: rule.app._id,
            active: !!rule.active,
            groupId: membership?.groupId,
            groupName: membership?.groupName,
        };
    });

    const edgesById = new Map<string, PipelineGraphEdge>();

    for (const sourceRule of liveRules) {
        for (const targetRule of liveRules) {
            if (sourceRule._id === targetRule._id) continue;
            const ioLinks = findIoLinksBetweenRules(sourceRule, targetRule);
            if (ioLinks.length === 0) continue;

            const sourceNodeId = sourceRule._id as string;
            const targetNodeId = targetRule._id as string;
            const edgeId = `${sourceNodeId}->${targetNodeId}`;
            const inactive = !sourceRule.active || !targetRule.active;
            const existing = edgesById.get(edgeId);
            if (existing) {
                existing.ioLinks.push(...ioLinks);
            } else {
                edgesById.set(edgeId, {
                    id: edgeId,
                    sourceNodeId,
                    targetNodeId,
                    ioLinks,
                    inactive,
                });
            }
        }
    }

    return {
        nodes,
        edges: [...edgesById.values()],
        groups,
    };
}

export const GROUP_NODE_ID_PREFIX = 'group:';
export const APP_NODE_ID_PREFIX = 'app:';

/** Restrict the graph to one rule group (nodes + edges entirely within that group). */
export function filterPipelineGraphByGroup(graph: PipelineGraph, groupId: string): PipelineGraph {
    const group = graph.groups.find((item) => item.id === groupId);
    if (!group) {
        return { nodes: [], edges: [], groups: [] };
    }
    const ruleIdSet = new Set(group.ruleIds);
    const nodes = graph.nodes.filter((node) => ruleIdSet.has(node.ruleId));
    const nodeIds = new Set(nodes.map((node) => node.id));
    const edges = graph.edges.filter((edge) => nodeIds.has(edge.sourceNodeId) && nodeIds.has(edge.targetNodeId));
    return { nodes, edges, groups: [group] };
}

export type PipelineCanvasGroupNode = {
    /** Canvas node id (`group:<groupId>`) */
    id: string;
    groupId: string;
    groupName: string;
    ruleIds: string[];
    activeCount: number;
};

/** A rendered rule node; carries every rule merged into it (same group + same app) */
export type PipelineCanvasRuleNode = PipelineGraphNode & { ruleIds: string[] };

export type PipelineCanvasGraph = {
    /** Rules rendered individually because their group is expanded */
    ruleNodes: PipelineCanvasRuleNode[];
    /** Groups rendered as a single collapsed node */
    collapsedGroupNodes: PipelineCanvasGroupNode[];
    /** Groups rendered as containers around their rule nodes */
    expandedGroups: PipelineGraphGroup[];
    /** Edges between canvas nodes (rule ids, `app:` ids, or `group:<groupId>` ids) */
    edges: PipelineGraphEdge[];
};

/**
 * Canvas node id for a rule: one node per app within a group. Multiple rules that
 * run the same app in the same group share this id and are merged on the canvas.
 */
export function canvasNodeIdForRule(_graph: PipelineGraph, ruleNode: PipelineGraphNode): string {
    return `${APP_NODE_ID_PREFIX}${ruleNode.groupId ?? ''}:${ruleNode.appId}`;
}

function mergeCanvasEdge(
    edgesById: Map<string, PipelineGraphEdge>,
    sourceNodeId: string,
    targetNodeId: string,
    edge: PipelineGraphEdge
) {
    if (sourceNodeId === targetNodeId) return;
    // Keep active and inactive connections as separate visual edges so inactive
    // links are not absorbed into a single active aggregate.
    const edgeId = `${sourceNodeId}->${targetNodeId}:${edge.inactive ? 'off' : 'on'}`;
    const existing = edgesById.get(edgeId);
    if (existing) {
        existing.ioLinks.push(...edge.ioLinks);
        existing.mergedEdgeCount = (existing.mergedEdgeCount ?? 1) + 1;
        return;
    }
    edgesById.set(edgeId, {
        id: edgeId,
        sourceNodeId,
        targetNodeId,
        ioLinks: [...edge.ioLinks],
        inactive: edge.inactive,
        mergedEdgeCount: 1,
    });
}

/**
 * Two-level view of the pipeline: every rule group is a canvas node. Collapsed
 * groups are super-nodes; expanded groups are compound containers around
 * app-merged rule nodes. Inter-group edges always endpoint on group nodes;
 * intra-group edges appear only when that group is expanded.
 */
export function collapsePipelineGraphGroups(
    graph: PipelineGraph,
    expandedGroupIds: ReadonlySet<string>
): PipelineCanvasGraph {
    const isExpanded = (groupId: string) => expandedGroupIds.has(groupId);

    const collapsedGroupNodes: PipelineCanvasGroupNode[] = [];
    const expandedGroups: PipelineGraphGroup[] = [];

    graph.groups.forEach((group) => {
        if (isExpanded(group.id)) {
            expandedGroups.push(group);
            return;
        }
        collapsedGroupNodes.push({
            id: `${GROUP_NODE_ID_PREFIX}${group.id}`,
            groupId: group.id,
            groupName: group.name,
            ruleIds: group.ruleIds,
            activeCount: 0,
        });
    });

    const groupIdByRuleNodeId = new Map<string, string>();
    const canvasNodeIdByRuleNodeId = new Map<string, string>();
    const ruleNodesByCanvasNodeId = new Map<string, PipelineCanvasRuleNode>();
    const activeCountByGroupNodeId = new Map<string, number>();

    graph.nodes.forEach((node) => {
        if (!node.groupId) return;
        groupIdByRuleNodeId.set(node.id, node.groupId);

        const groupNodeId = `${GROUP_NODE_ID_PREFIX}${node.groupId}`;
        if (node.active) {
            activeCountByGroupNodeId.set(groupNodeId, (activeCountByGroupNodeId.get(groupNodeId) ?? 0) + 1);
        }

        if (!isExpanded(node.groupId)) return;

        // Same app used by several rules in one group renders as one node
        const canvasNodeId = canvasNodeIdForRule(graph, node);
        canvasNodeIdByRuleNodeId.set(node.id, canvasNodeId);
        const existing = ruleNodesByCanvasNodeId.get(canvasNodeId);
        if (existing) {
            existing.ruleIds.push(node.ruleId);
            existing.active = existing.active || node.active;
        } else {
            ruleNodesByCanvasNodeId.set(canvasNodeId, { ...node, id: canvasNodeId, ruleIds: [node.ruleId] });
        }
    });

    collapsedGroupNodes.forEach((groupNode) => {
        groupNode.activeCount = activeCountByGroupNodeId.get(groupNode.id) ?? 0;
    });

    const edgesById = new Map<string, PipelineGraphEdge>();
    graph.edges.forEach((edge) => {
        const sourceGroupId = groupIdByRuleNodeId.get(edge.sourceNodeId);
        const targetGroupId = groupIdByRuleNodeId.get(edge.targetNodeId);
        if (!sourceGroupId || !targetGroupId) return;

        if (sourceGroupId === targetGroupId) {
            // Intra-group: only visible when the group is expanded
            if (!isExpanded(sourceGroupId)) return;
            const sourceNodeId = canvasNodeIdByRuleNodeId.get(edge.sourceNodeId);
            const targetNodeId = canvasNodeIdByRuleNodeId.get(edge.targetNodeId);
            if (!sourceNodeId || !targetNodeId) return;
            mergeCanvasEdge(edgesById, sourceNodeId, targetNodeId, edge);
            return;
        }

        // Inter-group: always attach to group containers, never child app nodes
        mergeCanvasEdge(
            edgesById,
            `${GROUP_NODE_ID_PREFIX}${sourceGroupId}`,
            `${GROUP_NODE_ID_PREFIX}${targetGroupId}`,
            edge
        );
    });

    return {
        ruleNodes: [...ruleNodesByCanvasNodeId.values()],
        collapsedGroupNodes,
        expandedGroups,
        edges: [...edgesById.values()],
    };
}

/**
 * Longest-path layer index for each node in a DAG (sources at layer 0). Used to
 * detect edges that skip intermediate layers.
 */
export function assignNodeLayers(edges: PipelineGraphEdge[]): Map<string, number> {
    const outgoingByNodeId = new Map<string, string[]>();
    const indegreeByNodeId = new Map<string, number>();
    const nodeIds = new Set<string>();

    edges.forEach((edge) => {
        nodeIds.add(edge.sourceNodeId);
        nodeIds.add(edge.targetNodeId);
        if (!indegreeByNodeId.has(edge.sourceNodeId)) indegreeByNodeId.set(edge.sourceNodeId, 0);
        indegreeByNodeId.set(edge.targetNodeId, (indegreeByNodeId.get(edge.targetNodeId) ?? 0) + 1);
        const outgoing = outgoingByNodeId.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge.targetNodeId);
        outgoingByNodeId.set(edge.sourceNodeId, outgoing);
    });

    const layerByNodeId = new Map<string, number>();
    const queue: string[] = [];
    nodeIds.forEach((nodeId) => {
        layerByNodeId.set(nodeId, 0);
        if ((indegreeByNodeId.get(nodeId) ?? 0) === 0) queue.push(nodeId);
    });

    while (queue.length > 0) {
        const nodeId = queue.shift() as string;
        const sourceLayer = layerByNodeId.get(nodeId) ?? 0;
        (outgoingByNodeId.get(nodeId) ?? []).forEach((targetNodeId) => {
            layerByNodeId.set(targetNodeId, Math.max(layerByNodeId.get(targetNodeId) ?? 0, sourceLayer + 1));
            const remaining = (indegreeByNodeId.get(targetNodeId) ?? 1) - 1;
            indegreeByNodeId.set(targetNodeId, remaining);
            if (remaining === 0) queue.push(targetNodeId);
        });
    }

    return layerByNodeId;
}

/**
 * Ids of edges that close a cycle (DFS back edges). Every cycle in the graph
 * contains at least one of these edges.
 */
export function findCycleEdgeIds(edges: PipelineGraphEdge[]): Set<string> {
    const outgoingByNodeId = new Map<string, PipelineGraphEdge[]>();
    const nodeIds = new Set<string>();
    edges.forEach((edge) => {
        const outgoing = outgoingByNodeId.get(edge.sourceNodeId) ?? [];
        outgoing.push(edge);
        outgoingByNodeId.set(edge.sourceNodeId, outgoing);
        nodeIds.add(edge.sourceNodeId);
        nodeIds.add(edge.targetNodeId);
    });

    const visited = new Set<string>();
    const onStack = new Set<string>();
    const cycleEdgeIds = new Set<string>();

    function visit(nodeId: string) {
        visited.add(nodeId);
        onStack.add(nodeId);
        (outgoingByNodeId.get(nodeId) ?? []).forEach((edge) => {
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
