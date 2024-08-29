import { IDataType } from '@/models/App.model';
import { Node } from 'reactflow';

export const DATATYPE_NODE_HEIGHT = 60;
export const DATATYPE_NODE_WIDTH = 80;
export const DATATYPE_NODE_PADDING = 10;

export const ZOOM_THRESHOLD = 0.9;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    DatatypeNode = 'DatatypeNode',
    AppDatatypeNode = 'AppDatatypeNode',
}

export enum ENodeType {
    APP = 'APP',
    DATATYPE = 'DATATYPE',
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
    inputs: {
        isInputOrOutput: 'input' | 'output';
        datatypeId: string;
        datatypeTags: string[];
    }[];
    outputs: {
        isInputOrOutput: 'input' | 'output';
        datatypeId: string;
        datatypeTags: string[];
    }[];
};

export type INodeDatatypeData = INodeData & {
    datatypeId: string;
    datatypeTags: string[];
};

export interface IEdgeData {
    sourceId: string;
    sourceNodeType: ENodeType;
    targetId: string;
    targetNodeType: ENodeType;
}
