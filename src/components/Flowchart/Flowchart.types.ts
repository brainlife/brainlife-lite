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
    EDGE = 'EDGE',
}

export interface INodeData {
    nodeType: ENodeType;
    ignoreLayout?: boolean;
}

export type IPlaygroundTaskNodeData = INodeData & {
    task: ITask;
};

export type IPipelineAppNodeData = INodeData & {
    ruleId: string;
    appId: string;
    config: ITaskConfig;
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
}
