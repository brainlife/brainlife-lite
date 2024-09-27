import { DATATYPE_NODE_HEIGHT, DATATYPE_NODE_PADDING, DATATYPE_NODE_WIDTH, ENodeType } from './Flowchart.types';

export const getWidth = (type: ENodeType) => {
    switch (type) {
        case ENodeType.APP:
            return DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING;
        case ENodeType.DATATYPE:
        default:
            return DATATYPE_NODE_WIDTH;
    }
};

export const getHeight = (type: ENodeType) => {
    switch (type) {
        case ENodeType.APP:
            return DATATYPE_NODE_HEIGHT * 2;
        case ENodeType.DATATYPE:
        default:
            return DATATYPE_NODE_HEIGHT;
    }
};
