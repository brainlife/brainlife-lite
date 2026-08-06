import { ITask, ITaskConfig, ITaskInput, ITaskOutput } from '@/models/Instance.model';

export const DATATYPE_NODE_HEIGHT = 100;
export const DATATYPE_NODE_WIDTH = 100;
export const DATATYPE_NODE_PADDING = 6;

export const ZOOM_THRESHOLD = 0.6;

export enum FlowchartNodeType {
    PlaygroundTaskNode = 'PlaygroundTaskNode',
    PipelineAppNode = 'PipelineAppNode',
    PlaygroundDatatypeNode = 'PlaygroundDatatypeNode',
    PipelineDatatypeNode = 'PipelineDatatypeNode',
    Edge = 'Edge',
}

export enum ENodeType {
    TASK_OR_RULE = 'TASK_OR_RULE',
    DATATYPE = 'DATATYPE',
    GROUP = 'GROUP',
    EDGE = 'EDGE',
}

export interface INodeData {
    nodeType: ENodeType;
    ignoreLayout?: boolean;
}

export type IPlaygroundTaskNodeData = INodeData & {
    task: ITask;
};

/** Per-edge connection point placed by ELK on the west (target) or east (source) side */
export type IPipelineNodeHandle = {
    id: string;
    type: 'source' | 'target';
    /** Distance from top of the node box to the handle center (px) */
    top: number;
};

export type IPipelineAppNodeData = INodeData & {
    ruleId: string;
    /** All rules merged into this node (same app within one rule group); first entry is `ruleId` */
    ruleIds?: string[];
    appId: string;
    config: ITaskConfig;
    /** True when at least one merged rule is active (from the pipeline graph) */
    active?: boolean;
    /** One handle per incident edge; positions come from ELK port layout */
    handles?: IPipelineNodeHandle[];
};

export type IPlaygroundDatatypeNodeData = INodeData & {
    config: ITaskInput | ITaskOutput;
    taskId: string;
    isOutput: boolean;
};

export type IPipelineDatatypeNodeData = INodeData & {
    datatypeId: string;
    datatypeTags: string[];
    datatypeTagsPass: string | undefined;
};

export interface IEdgeData {
    sourceId: string;
    sourceNodeType: ENodeType;
    targetId: string;
    targetNodeType: ENodeType;
    nodeType: ENodeType;
    /** Participating endpoint rules that are active */
    activeRuleCount?: number;
    /** Unique rules on either endpoint that contribute at least one connection */
    ruleCount?: number;
    /** Connections that can carry data (archived, not ignored, both rules active) */
    liveConnectionCount?: number;
    /** All datatype-compatible connections (including blocked ones) */
    connectionCount?: number;
    tooltip?: string;
    colorIndex?: number;
    /** Edge closes a cycle in the pipeline graph */
    backEdge?: boolean;
    /**
     * True when any underlying I/O link’s source output uses `datatype_tags_pass`.
     * Matching is approximate; keep for edge detail UI later.
     */
    affectedByDatatypeTagsPass?: boolean;
    /** ELK orthogonal bend points (graph coordinates); endpoints come from React Flow handles */
    bendPoints?: { x: number; y: number }[];
}
