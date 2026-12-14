export type PipelineNode = {
    id: string;
    appId: string;
    active: boolean;
    groupId?: string;
    groupName?: string;
};

export type PipelineGraphNode = PipelineNode & {
    ruleId: string;
};

export type PipelineCanvasAppNode = PipelineNode & {
    /** Automations merged into this canvas node (same app within one group / ungrouped) */
    ruleIds: string[];
};

export type PipelineGraphGroup = {
    id: string;
    name: string;
    ruleIds: string[];
    /** Index in `project.pipelines.items` for a top-level pipeline group. */
    pipelineItemIndex?: number;
    /** Optional group accent color from `project.pipelines` */
    color?: string;
    /** a lab's or center's standard pipeline: shown locked */
    locked?: boolean;
    /** the standard pipeline's id, when locked */
    pipelineId?: string;
};

export type PipelineCanvasGroupNode = {
    /** Canvas node id (`grp_<groupId>`) */
    id: string;
    groupId: string;
    groupName: string;
    ruleIds: string[];
    activeCount: number;
    /** Optional group accent color from `project.pipelines` */
    color?: string;
};

/** Per-edge connection point placed by ELK on the west (target) or east (source) side */
export type IPipelineNodeHandle = {
    id: string;
    type: 'source' | 'target';
    /** Distance from top of the node box to the handle center (px) */
    top: number;
};

export type IPipelineAppNodeData = {
    /** Automations merged into this canvas node (same app within one group / ungrouped) */
    ruleIds: string[];
    appId: string;
    /** Present when the node is nested under a pipeline group */
    groupId?: string;
    /** True when at least one merged rule is active (from the pipeline graph) */
    active?: boolean;
    /** One handle per incident edge; positions come from ELK port layout */
    handles?: IPipelineNodeHandle[];
};

export type IPipelineGroupNodeData = {
    groupId: string;
    groupName: string;
    ruleCount: number;
    activeCount: number;
    expanded: boolean;
    /** Optional accent color from `project.pipelines` */
    color?: string;
    /** One handle per incident inter-group edge; positions come from ELK port layout */
    handles?: IPipelineNodeHandle[];
    onToggleExpanded?: () => void;
};

export type IPipelineEdgeData = {
    sourceId: string;
    targetId: string;
    /** Participating endpoint rules that are active */
    activeRuleCount?: number;
    /** Unique rules on either endpoint that contribute at least one connection */
    ruleCount?: number;
    /** Connections that can carry data (archived, not ignored, both rules active) */
    liveConnectionCount?: number;
    /** All datatype-compatible connections (including blocked ones) */
    connectionCount?: number;
    /** ELK orthogonal bend points (graph coordinates); endpoints come from React Flow handles */
    bendPoints?: { x: number; y: number }[];
};

/**
 * One potential handoff for a target input. Multiple source outputs that could
 * satisfy the same input are ambiguous candidates — not separate connections.
 */
export type PipelineGraphIoLink = {
    sourceRuleId: string;
    targetRuleId: string;
    sourceRuleActive: boolean;
    targetRuleActive: boolean;
    targetInputId: string;
    datatypeId: string;
    sourceCandidates: {
        sourceOutputId: string;
        datatypeTags: string[];
        shouldArchive: boolean;
        datatypeTagsPass?: string;
    }[];
    /** Target rule marks this input as ignored (`input_selection`) */
    inputIgnored?: boolean;
};

export type PipelineGraphEdge = {
    id: string;
    sourceNodeId: string;
    targetNodeId: string;
    ioLinks: PipelineGraphIoLink[];
};

/** Aggregated edge metrics: participating automations + datatype connections. */
export type PipelineEdgeStats = {
    /** Participating endpoint rules that are active */
    activeRuleCount: number;
    /** Unique rules on either endpoint that contribute at least one connection */
    ruleCount: number;
    /** Connections that can carry data (archived, not ignored, both rules active) */
    liveConnectionCount: number;
    /** All datatype-compatible connections (including blocked ones) */
    connectionCount: number;
};

export type PipelineCanvasGraph = {
    /**
     * App-merged nodes: nested inside an expanded group, or free-floating at the
     * root when ungrouped (`groupId` omitted).
     */
    canvasNodes: PipelineCanvasAppNode[];
    /** Groups rendered as a single collapsed node */
    collapsedGroupNodes: PipelineCanvasGroupNode[];
    /** Groups rendered as expanded containers around their app nodes */
    expandedGroupNodes: PipelineCanvasGroupNode[];
    /** Edges between canvas nodes (`app_…` ids or `grp_…` ids) */
    canvasEdges: PipelineGraphEdge[];
};

/**
 * Automations list row order mirroring `pipelines.items` (groups and free rules
 * interleaved), then orphan live rules not present in the pipeline.
 */
export type PipelineListEntry =
    | { type: 'group'; group: PipelineGraphGroup }
    | { type: 'rule'; ruleId: string; pipelineItemIndex?: number };

export type PipelineGraph = {
    nodes: PipelineGraphNode[];
    edges: PipelineGraphEdge[];
    groups: PipelineGraphGroup[];
    listEntries: PipelineListEntry[];
};
