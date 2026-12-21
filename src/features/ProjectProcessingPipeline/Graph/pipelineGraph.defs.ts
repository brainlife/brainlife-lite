import type { PipelineGraphNode } from '@/domains/pipeline/PipelineGraph.model';

/** Avoid `:` / `.` in node ids — ELK port parsing and React Flow selectors are brittle with them */
export const APP_NODE_ID_PREFIX = 'app_';
export const GROUP_NODE_ID_PREFIX = 'grp_';

/**
 * Canvas node id for a rule: one node per app within a group (or among free-floating
 * ungrouped rules). Multiple rules that run the same app in the same scope share this id.
 */
export function getCanvasNodeRuleId(ruleNode: PipelineGraphNode): string {
    if (!ruleNode.groupId) {
        return `${APP_NODE_ID_PREFIX}${ruleNode.appId}`;
    }
    return `${APP_NODE_ID_PREFIX}${ruleNode.groupId}_${ruleNode.appId}`;
}

/** Canvas node id for a group container (collapsed leaf or expanded compound). */
export function getCanvasNodeGroupId(groupId: string): string {
    return `${GROUP_NODE_ID_PREFIX}${groupId}`;
}

export const PIPELINE_APP_NODE_TYPE = 'PipelineAppNode';
export const PIPELINE_GROUP_NODE_TYPE = 'PipelineGroupNode';
export const PIPELINE_EDGE_TYPE = 'PipelineEdge';

/** Layout footprint for rounded-square app nodes (name rendered inside) */
export const APP_NODE_WIDTH = 340;
export const APP_NODE_HEIGHT = 340;

export const GROUP_NODE_WIDTH = 520;
export const GROUP_NODE_HEIGHT = 340;

export type PipelineGraphToCanvasOptions = {
    onToggleGroupExpanded?: (groupId: string, options?: { expand?: boolean }) => void;
};
