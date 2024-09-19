import { IAppConfig } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';

export const DATATYPE_NODE_HEIGHT = 100;
export const DATATYPE_NODE_WIDTH = 100;
export const DATATYPE_NODE_PADDING = 6;

export const ZOOM_THRESHOLD = 0.6;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    DatatypeNode = 'DatatypeNode',
    AppDatatypeNode = 'AppDatatypeNode',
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

export type INodeAppData = INodeData & {
    appId: string;
    appRuleIdentifier: string;
    appConfig: IAppConfig;
};

export type INodeDatatypeData = INodeData & {
    datatypeId: string;
    datatypeTags: string[];
    datatypeIdentifier: string;
};

export interface IEdgeData {
    sourceId: string;
    sourceNodeType: ENodeType;
    targetId: string;
    targetNodeType: ENodeType;
    nodeType: ENodeType;
}

export type IFlowchartTask = ITask & { appRuleIdentifier: string };
