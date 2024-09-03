import { IDataset } from '@/models/Dataset.model';
import { ITask, ITaskOutput } from '@/models/Instance.model';

export const DATATYPE_NODE_HEIGHT = 100;
export const DATATYPE_NODE_WIDTH = 100;
export const DATATYPE_NODE_PADDING = 6;

export const ZOOM_THRESHOLD = 0.4;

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

// These are services that are not part of the default brainlife pipeline no matter what data is used
export enum EDefaultBrainlifeServices {
    APPSTAGE = 'brainlife/app-stage',
}

export interface INodeData {
    nodeType: ENodeType;
    id: string;
    ignoreLayout?: boolean;
}

export type INodeAppData = INodeData & {
    appId: string;
    taskId: string;
};

export type INodeDatatypeData = INodeData & {
    taskId: string;
    datasetId: string;
    outputId: string;
};

export interface IEdgeData {
    sourceId: string;
    sourceNodeType: ENodeType;
    targetId: string;
    targetNodeType: ENodeType;
    nodeType: ENodeType;
}

export interface ITaskData {
    taskOutput: ITaskOutput;
    task: ITask;
    dataset?: IDataset; // only present if data has been archived
    dtvTask?: ITask; // only present if data has been validated
    secondaryTask?: ITask; // only present if there is a secondary task (either from 1. validator/secondary or 2. content from the datatype with groupAnalysis enabled)
}
