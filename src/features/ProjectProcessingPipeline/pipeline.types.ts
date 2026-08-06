export type PipelineNode = {
    id: string;
    appId: string;
    active: boolean;
    groupId?: string;
    groupName?: string;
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

export type PipelineGraphNode = PipelineNode & {
    ruleId: string;
};

export type PipelineCanvasAppNode = PipelineNode & {
    /** Automations merged into this node; first entry is the representative for lookups */
    ruleIds: string[];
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

export type PipelineGraphGroup = {
    id: string;
    name: string;
    ruleIds: string[];
    /** Index in `project.pipelines.items` for a top-level pipeline group. */
    pipelineItemIndex?: number;
    /** Optional group accent color from `project.pipelines` */
    color?: string;
};

export type PipelineCanvasGraph = {
    /**
     * App-merged nodes: nested inside an expanded group, or free-floating at the
     * root when ungrouped (`groupId` omitted).
     */
    ruleNodes: PipelineCanvasAppNode[];
    /** Groups rendered as a single collapsed node */
    collapsedGroupNodes: PipelineCanvasGroupNode[];
    /** Groups rendered as containers around their rule nodes */
    expandedGroupNodes: PipelineGraphGroup[];
    /** Edges between canvas nodes (`app_…` ids or `grp_…` ids) */
    edges: PipelineGraphEdge[];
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
