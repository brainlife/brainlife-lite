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
    inactive?: boolean;
    tooltip?: string;
    colorIndex?: number;
    /** Edge closes a cycle in the pipeline graph */
    backEdge?: boolean;
    /** Number of underlying rule→rule connections aggregated into this edge */
    linkCount?: number;
    /** Target layer − source layer; > 1 means the edge skips intermediate layers */
    layerSpan?: number;
    /** Edge skips intermediate layers and is hidden until the user reveals it */
    longSpan?: boolean;
    /** Whether a long-span edge is currently drawn (toggled by click) */
    revealed?: boolean;
    /** Toggle reveal for a long-span edge (set by the flowchart) */
    onToggleLongSpan?: () => void;
    /** Display label for the source automation (app name) */
    sourceLabel?: string;
    /** Display label for the target automation (app name) */
    targetLabel?: string;
    /** ELK orthogonal bend points (graph coordinates); endpoints come from React Flow handles */
    bendPoints?: { x: number; y: number }[];
}
