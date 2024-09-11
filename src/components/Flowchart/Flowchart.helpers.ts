import { FlowchartNodeType, DATATYPE_NODE_WIDTH, DATATYPE_NODE_PADDING, DATATYPE_NODE_HEIGHT } from './Flowchart.types';

export const getWidth = (type: FlowchartNodeType) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            return DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING;
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_WIDTH;
    }
};

export const getHeight = (type: FlowchartNodeType) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            return DATATYPE_NODE_HEIGHT * 2;
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_HEIGHT;
    }
};
