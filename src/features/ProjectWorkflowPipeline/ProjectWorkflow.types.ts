export const DATATYPE_NODE_HEIGHT = 40;
export const DATATYPE_NODE_HEIGHT_HALF = DATATYPE_NODE_HEIGHT / 2;
export const DATATYPE_NODE_WIDTH = 70;
export const DATATYPE_NODE_PADDING = 10;
export const DATATYPE_NODE_PADDING_HALF = DATATYPE_NODE_PADDING / 2;

export const ZOOM_THRESHOLD = 0.9;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    DatatypeOutputNode = 'DatatypeOutputNode',
    DatatypeInputNode = 'DatatypeInputNode',
}

export enum ENodeType {
    APP = 'APP',
    DATATYPE = 'DATATYPE',
}

// These are services that are not part of the default brainlife pipeline no matter what data is used
export enum EDefaultBrainlifeServices {
    APPSTAGE = 'brainlife/app-stage',
}
