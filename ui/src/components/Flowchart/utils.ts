import { Node } from 'reactflow';
import { IApp, IPipeline } from '../../hooks/useGetPipelines';

export const NODE_WIDTH = 300;
export const NODE_HEIGHT = 250;

export enum FlowchartNodeType {
    AppNode = 'AppNode',
    DatatypeNode = 'DatatypeNode',
}

export const constructDatatypeNodes = () => {};

export const constructAppNodesFromPipeline = (pipeline: IPipeline): Node<IApp>[] => {
    const x = pipeline.apps.map((app, index) => ({
        id: app._id,
        type: 'AppNode',
        data: app,
        position: {
            x: 0,
            y: index * (NODE_HEIGHT + 10),
        },
    }));
    console.log({ x });
    return x;
};
