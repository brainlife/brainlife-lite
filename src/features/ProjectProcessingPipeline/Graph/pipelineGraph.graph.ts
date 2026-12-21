import { IApp } from '@/domains/app/App.model';
import { IRule } from '@/domains/rule/Rule.model';
import { IProjectPipeline, IProjectPipelineGroup, IProjectPipelineGroupItem } from '@/domains/rule/Pipeline.model';
import { isCanvasSafeGroupId } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import { getId } from '@/lib/mongoId';
import { datatypesAreCompatible, tagsMatch } from '@/domains/datatype/datatypeCompatibility';
import { v4 as uuid } from 'uuid';
import type {
    PipelineGraph,
    PipelineGraphEdge,
    PipelineGraphGroup,
    PipelineGraphIoLink,
    PipelineGraphNode,
    PipelineListEntry,
} from '@/domains/pipeline/PipelineGraph.model';

/** True for pipeline group nodes, including legacy records that omit `type`. */
function isPipelineGroup(item: IProjectPipelineGroup | IProjectPipelineGroupItem): item is IProjectPipelineGroup {
    if (item.type === 'group') return true;
    if (item.type === 'rule') return false;
    return Array.isArray((item as IProjectPipelineGroup).items) && !(item as IProjectPipelineGroupItem).ruleId;
}

/** Skip non-graph items (e.g. legacy `readme` notes inside groups). */
function isGroupOrRuleItem(item: IProjectPipelineGroup | IProjectPipelineGroupItem): boolean {
    const itemType = (item as { type?: string }).type;
    return itemType === 'group' || itemType === 'rule';
}

function getRuleInputDatatypeTags(rule: IRule, inputId: string): string[] {
    const app = rule.app as IApp;
    const input = app.inputs.find((item) => item.id === inputId);
    const extraTags = (rule.extra_datatype_tags?.[inputId] || []) as string[];
    return [...extraTags, ...(input?.datatype_tags || [])];
}

/**
 * Declared datatype tags on a rule output for static matching.
 * When `datatype_tags_pass` is set, also include that input's declared
 * `datatype_tags` (runtime still may pass additional dataset tags).
 */
function getRuleOutputDatatypeTags(
    rule: IRule,
    outputId: string | undefined
): { datatypeTags: string[]; datatypeTagsPass?: string } {
    const app = rule.app as IApp;
    const output = app.outputs.find((item) => item.id === outputId);
    const datatypeTags = [...(output?.datatype_tags || [])];
    const datatypeTagsPass = output?.datatype_tags_pass || undefined;
    if (!datatypeTagsPass) return { datatypeTags: datatypeTags };

    const passInputId = app.inputs.find((item) => item.id === datatypeTagsPass);
    if (!passInputId?.id) return { datatypeTags: datatypeTags };
    const inputDatatypeTags = getRuleInputDatatypeTags(rule, passInputId.id);
    const passTags = inputDatatypeTags ?? [];
    if (passTags.length > 0) {
        passTags.forEach((tag) => {
            if (!datatypeTags.includes(tag)) datatypeTags.push(tag);
        });
    }
    return { datatypeTags, datatypeTagsPass };
}

/**
 * Reads group membership from `project.pipelines`. Groups are user-defined
 * collections of rule ids. Nested groups (supported by classic brainlife) are collected recursively.
 * Live rules whose ids are not listed in any group are free-floating on the canvas
 * (no groupId) and appear as individual rows in the automations list.
 */
function organizeRulesIntoGroups(
    pipelines: IProjectPipeline | undefined,
    rules: IRule[]
): { groups: PipelineGraphGroup[]; ruleIdToGroups: Map<string, { groupId: string; groupName: string }> } {
    const ruleIdToGroups = new Map<string, { groupId: string; groupName: string }>();
    const ruleIds = new Set(rules.map((rule) => rule._id as string));

    const groupDrafts: PipelineGraphGroup[] = [];
    const usedGroupIds = new Set<string>();

    const registerGroup = (group: IProjectPipelineGroup, pipelineItemIndex: number | undefined) => {
        const groupName = group.name || `Unlabeled group ${pipelineItemIndex}`;
        // Prefer the stored group id; mint a uuid when missing/unsafe (canvas-only until next pipeline save)
        const canUseGroupId = !!group?.id && isCanvasSafeGroupId(group.id) && !usedGroupIds.has(group.id);
        const groupId = canUseGroupId ? group.id! : uuid();
        usedGroupIds.add(groupId);
        if (!canUseGroupId) {
            group.id = groupId;
        }

        const groupDraft: PipelineGraphGroup = {
            id: groupId,
            name: groupName,
            ruleIds: [],
            pipelineItemIndex,
            color: group.color,
            ...(group.locked ? { locked: true, pipelineId: group.pipeline } : {}),
        };
        groupDrafts.push(groupDraft);

        (group.items || []).forEach((child) => {
            if (!isGroupOrRuleItem(child)) return;
            if (isPipelineGroup(child)) {
                // should hopefully never happen
                registerGroup(child, undefined);
                return;
            }
            const ruleId = child.ruleId;
            if (!ruleId || !ruleIds.has(ruleId) || ruleIdToGroups.has(ruleId)) return;
            groupDraft.ruleIds.push(ruleId);
            ruleIdToGroups.set(ruleId, { groupId: groupDraft.id, groupName: groupDraft.name });
        });
    };

    (pipelines?.items || []).forEach((item, index) => {
        if (!isGroupOrRuleItem(item) || !isPipelineGroup(item)) return;
        registerGroup(item, index);
    });

    return { groups: groupDrafts, ruleIdToGroups };
}

/**
 * Automations list order: walk `pipelines.items` (groups and free rules interleaved),
 * then append orphan live rules not present in the pipeline.
 */
function buildPipelineListEntries(
    pipelines: IProjectPipeline | undefined,
    groups: PipelineGraphGroup[],
    ruleIdToGroups: Map<string, { groupId: string; groupName: string }>,
    ruleIds: Set<string>
): PipelineListEntry[] {
    const pipelineIndexToGroup = new Map<number, PipelineGraphGroup>();
    groups.forEach((group) => {
        if (group.pipelineItemIndex != null) {
            pipelineIndexToGroup.set(group.pipelineItemIndex, group);
        }
    });

    const entries: PipelineListEntry[] = [];
    const alreadyAddedRuleIds = new Set<string>();

    (pipelines?.items || []).forEach((item, index) => {
        if (!isGroupOrRuleItem(item)) return;
        if (isPipelineGroup(item)) {
            const group = pipelineIndexToGroup.get(index);
            if (group) entries.push({ type: 'group', group });
            return;
        }
        const ruleId = (item as IProjectPipelineGroupItem).ruleId;
        if (!ruleId || !ruleIds.has(ruleId) || ruleIdToGroups.has(ruleId)) return;
        alreadyAddedRuleIds.add(ruleId);
        entries.push({ type: 'rule', ruleId, pipelineItemIndex: index });
    });

    // add any rules that were not added to the pipelines JSON for some reason (bug?)
    ruleIds.forEach((ruleId) => {
        // prevent duplicate rule entries
        if (ruleIdToGroups.has(ruleId) || alreadyAddedRuleIds.has(ruleId)) return;
        entries.push({ type: 'rule', ruleId });
    });

    return entries;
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

    // One link per target input. Multiple compatible source outputs are ambiguous candidates for that input
    targetApp.inputs.forEach((input) => {
        if (!input.id) return;
        // Input is sourced from another project — no local edge
        if (targetRule.input_project_override?.[input.id]) return;

        const inputDatatypeId = getId(input.datatype);
        if (!inputDatatypeId) return;

        const inputIgnored = inputSelection[input.id] === 'ignore';
        const inputDatatypeTags = getRuleInputDatatypeTags(targetRule, input.id);
        const targetAnnotationTags = targetRule.input_tags?.[input.id] || [];
        const sourceCandidates: PipelineGraphIoLink['sourceCandidates'] = [];

        sourceApp.outputs.forEach((output) => {
            if (!output.id) return;
            const outputDatatypeId = getId(output.datatype);
            if (!outputDatatypeId) return;

            const { datatypeTags: outputDatatypeTags, datatypeTagsPass } = getRuleOutputDatatypeTags(
                sourceRule,
                output.id
            );
            if (
                !datatypesAreCompatible(
                    { datatype: inputDatatypeId, datatypeTags: inputDatatypeTags },
                    { datatype: outputDatatypeId, datatypeTags: outputDatatypeTags },
                    false
                )
            ) {
                return;
            }

            // Rules match datasets by regular tags too: the target's input_tags must be
            // satisfied by the tags the source rule archives its output with. No
            // input_tags means the rule accepts any dataset of that datatype.
            const sourceAnnotationTags = sourceRule.output_tags?.[output.id] || [];
            if (!tagsMatch(targetAnnotationTags, sourceAnnotationTags, false)) return;

            sourceCandidates.push({
                sourceOutputId: output.id as string,
                datatypeTags: outputDatatypeTags,
                shouldArchive: !!sourceRule.archive?.[output.id]?.do,
                ...(datatypeTagsPass ? { datatypeTagsPass } : {}),
            });
        });

        if (sourceCandidates.length === 0) return;

        links.push({
            sourceRuleId: sourceRule._id as string,
            targetRuleId: targetRule._id as string,
            sourceRuleActive: !!sourceRule.active,
            targetRuleActive: !!targetRule.active,
            targetInputId: input.id,
            datatypeId: inputDatatypeId,
            sourceCandidates,
            ...(inputIgnored ? { inputIgnored: true } : {}),
        });
    });

    return links;
}

export function buildPipelineGraph(allRules: IRule[], pipelines?: IProjectPipeline): PipelineGraph {
    // Oldest first so edge/cycle-break order follows how users typically add rules
    const liveRules = allRules
        .filter((rule) => !rule.removed && rule._id)
        .sort((a, b) => {
            const aTime = a.create_date ? Date.parse(a.create_date) : 0;
            const bTime = b.create_date ? Date.parse(b.create_date) : 0;
            return aTime - bTime;
        });
    const { groups, ruleIdToGroups } = organizeRulesIntoGroups(pipelines, liveRules);

    const nodes: PipelineGraphNode[] = liveRules.map((rule) => {
        if (!rule.app || typeof rule.app === 'string') {
            throw new Error('app is undefined');
        }
        const ruleId = rule._id as string;
        // for free floating rule, groupId and groupName is undefined
        const ruleGroup = ruleIdToGroups.get(ruleId);
        return {
            id: ruleId,
            ruleId,
            appId: rule.app._id,
            active: !!rule.active,
            groupId: ruleGroup?.groupId,
            groupName: ruleGroup?.groupName,
        };
    });

    const edgeIdToEdge = new Map<string, PipelineGraphEdge>();

    for (const sourceRule of liveRules) {
        for (const targetRule of liveRules) {
            if (sourceRule._id === targetRule._id) continue; // no self loops
            const ioLinks = findIoLinksBetweenRules(sourceRule, targetRule);
            if (ioLinks.length === 0) continue;

            const sourceNodeId = sourceRule._id as string;
            const targetNodeId = targetRule._id as string;
            const edgeId = `${sourceNodeId}->${targetNodeId}`;
            const existing = edgeIdToEdge.get(edgeId);
            if (existing) {
                existing.ioLinks.push(...ioLinks);
            } else {
                edgeIdToEdge.set(edgeId, {
                    id: edgeId,
                    sourceNodeId,
                    targetNodeId,
                    ioLinks,
                });
            }
        }
    }

    const ruleIds = new Set(liveRules.map((rule) => rule._id as string));
    return {
        nodes,
        edges: [...edgeIdToEdge.values()],
        groups,
        // This is for the PipelineAutomationsList - it needs to know the original list of groups and rules (before any filtering occurs)
        listEntries: buildPipelineListEntries(pipelines, groups, ruleIdToGroups, ruleIds),
    };
}

export type FilteredPipelineListEntry =
    | { type: 'group'; group: PipelineGraphGroup; nodes: PipelineGraphNode[] }
    | { type: 'rule'; ruleId: string; pipelineItemIndex?: number; node: PipelineGraphNode };

/** Resolves the graph's list entries to nodes, keeping those whose app name or rule id contains `search`. */
export function filterPipelineListEntries(
    graph: PipelineGraph,
    appNameById: Map<string, string>,
    search: string
): FilteredPipelineListEntry[] {
    const query = search.trim().toLowerCase();
    const nodeMatches = (node: PipelineGraphNode) => {
        if (!query) return true;
        const appName = appNameById.get(node.appId) || '';
        return appName.toLowerCase().includes(query) || node.ruleId.toLowerCase().includes(query);
    };

    return graph.listEntries.flatMap((entry): FilteredPipelineListEntry[] => {
        if (entry.type === 'rule') {
            const node = graph.nodes.find((item) => item.ruleId === entry.ruleId);
            if (!node || !nodeMatches(node)) return [];
            return [{ type: 'rule', ruleId: entry.ruleId, pipelineItemIndex: entry.pipelineItemIndex, node }];
        }

        const nodes = entry.group.ruleIds
            .map((ruleId) => graph.nodes.find((item) => item.ruleId === ruleId))
            .filter((node): node is PipelineGraphNode => !!node && nodeMatches(node));
        return [{ type: 'group', group: entry.group, nodes }];
    });
}
