import { Node } from 'reactflow';
import { IDataType } from '../../hooks/useGetDataTypes';
import { IApp, IPipeline } from '../../hooks/useGetPipelines';

export const NODE_WIDTH = 400;
export const APP_NODE_HEIGHT = 250;

export const DATATYPE_NODE_HEIGHT = 80;
export const DATATYPE_NODE_WIDTH = 190;

export const APP_NODE_TITLE = 45;
export const APP_NODE_GAP = 20;
export const APP_INPUT_OUTPUT_HORIZONTAL_MARGIN = 15;
export const APP_INPUT_OUTPUT_MARGIN_BOTTOM = 5;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    DatatypeInputNode = 'DatatypeInputNode',
    DatatypeOutputNode = 'DatatypeOutputNode',
}

export const getWidth = () => {
    return DATATYPE_NODE_WIDTH * 2 + APP_INPUT_OUTPUT_HORIZONTAL_MARGIN * 2 + APP_NODE_GAP;
};

export const getHeight = ({ data, type }: { data: IApp | IDataType; type: FlowchartNodeType }) => {
    if (type === FlowchartNodeType.AppNode) {
        const appData = data as IApp;
        const maxOfInputsAndOutputs =
            appData.inputs.length > appData.outputs.length ? appData.inputs.length : appData.outputs.length;
        return (
            (DATATYPE_NODE_HEIGHT + APP_INPUT_OUTPUT_MARGIN_BOTTOM) * maxOfInputsAndOutputs +
            APP_NODE_TITLE +
            APP_INPUT_OUTPUT_MARGIN_BOTTOM * 2 // for bottom padding
        );
    } else {
        return DATATYPE_NODE_HEIGHT;
    }
};

export const mockLayout = (app: IApp, index: number) => {
    switch (index) {
        case 0:
            return {
                x: 0,
                y: 0,
            };
        case 1:
            return {
                x: getWidth() + 250,
                y: 0,
            };
        case 2:
            return {
                x: 2 * (getWidth() + 250),
                y: 0,
            };
        case 3:
            return {
                x: 0,
                y: 660,
            };
        case 4:
            return {
                x: getWidth() + 250,
                y: 320,
            };
        case 5:
        default:
            return {
                x: getWidth() + 250,
                y: 560,
            };
    }
};

export const constructDatatypeNodes = (pipeline: IPipeline): Node<IDataType>[] => {
    return [];
};

export const constructAppNodesFromPipeline = (pipeline: IPipeline): Node<IApp | IDataType>[] => {
    const nodes: Node<IApp | IDataType>[] = [];

    pipeline.apps.forEach((app, index) => {
        nodes.push({
            id: app._id,
            type: FlowchartNodeType.AppNode,
            data: app,
            position: mockLayout(app, index),
        });
        app.inputs.forEach((input, index) => {
            nodes.push({
                id: input._id || '',
                type: FlowchartNodeType.DatatypeInputNode,
                data: input.datatype as IDataType,
                position: {
                    x: APP_INPUT_OUTPUT_HORIZONTAL_MARGIN,
                    y: index * (DATATYPE_NODE_HEIGHT + APP_INPUT_OUTPUT_MARGIN_BOTTOM) + APP_NODE_TITLE,
                },
                parentId: app._id,
            });
        });

        app.outputs.forEach((output, index) => {
            nodes.push({
                id: output._id || '',
                type: FlowchartNodeType.DatatypeOutputNode,
                data: output.datatype as IDataType,
                position: {
                    x: DATATYPE_NODE_WIDTH + APP_NODE_GAP + APP_INPUT_OUTPUT_HORIZONTAL_MARGIN,
                    y: index * (DATATYPE_NODE_HEIGHT + APP_INPUT_OUTPUT_MARGIN_BOTTOM) + APP_NODE_TITLE,
                },
                parentId: app._id,
                style: {
                    borderRadius: '6px',
                },
            });
        });
    });

    return nodes;
};
