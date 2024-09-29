import { ITask, ITaskConfig } from '@/models/Instance.model';

export const DATATYPE_NODE_HEIGHT = 100;
export const DATATYPE_NODE_WIDTH = 100;
export const DATATYPE_NODE_PADDING = 6;

export const ZOOM_THRESHOLD = 0.6;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    PipelineAppNode = 'PipelineAppNode',
    DatatypeNode = 'DatatypeNode',
    PipelineDatatypeNode = 'PipelineDatatypeNode',
    Edge = 'Edge',
}

export enum ENodeType {
    APP = 'APP',
    DATATYPE = 'DATATYPE',
    EDGE = 'EDGE',
}

export interface INodeData {
    nodeType: ENodeType;
    ignoreLayout?: boolean;
}

export type INodeRuleData = INodeData & {
    ruleId: string;
    appRuleIdentifier: string;
    config: ITaskConfig;
};

export type INodeAppData = INodeData & {
    ruleId?: string;
    appId: string;
    appRuleIdentifier: string;
    config: ITaskConfig;
};

export type INodeDatatypeData = INodeData & {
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

export type IFlowchartTask = ITask & { appRuleIdentifier: string };
