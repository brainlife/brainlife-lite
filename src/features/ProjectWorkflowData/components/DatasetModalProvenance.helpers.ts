import { getLayoutedElements } from '@/components/Flowchart/Flowchart.utils';
import { IProv, IProvDatasetNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node } from 'reactflow';
import {
    EProvenanceFlowchartSelected,
    EProvenanceFlowchartType,
    IProvenanceFlowchartNodeData,
} from './DatasetModalProvenance.types';

export const NODE_HEIGHT = 300;
export const NODE_WIDTH = 400;

export const createGraphFromProv = (prov: IProv | undefined, dataset: IDataset | undefined | null) => {
    if (!dataset) throw new Error('No dataset selected');
    const nodes: Node<IProvenanceFlowchartNodeData>[] = [];
    const edges: Edge<IProv['edges'][0]>[] = [];

    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({
        // Direction for rank nodes. Can be TB, BT, LR, or RL, where T = top, B = bottom, L = left, and R = right.
        rankdir: 'TB',
        // Number of pixels between each rank in the layout.
        ranksep: 300,
        // Number of pixels that separate nodes horizontally in the layout.
        nodesep: 400,
        // Alignment for rank nodes. Can be UL, UR, DL, or DR, where U = up, D = down, L = left, and R = right.
        align: 'DL',
    });

    prov?.nodes?.forEach((node) => {
        if (node.idx === undefined) return;

        const newNode: Node<IProvenanceFlowchartNodeData> = {
            id: node.idx.toString(),
            type: node.type === 'output' ? EProvenanceFlowchartType.OUTPUT : node.type,
            data: {
                node: node,
                selected: {
                    data: dataset,
                    type: EProvenanceFlowchartSelected.DATASET,
                },
            },
            position: { x: 0, y: 0 },
            width: NODE_WIDTH,
            height: NODE_HEIGHT,
        };

        nodes.push(newNode);
        dagreGraph.setNode(newNode.id, { ...newNode } as dagre.Label);

        if (
            node.type === 'dataset' &&
            (node as IProvDatasetNode).storage &&
            (node as IProvDatasetNode).storage !== 'copy'
        ) {
            const newStorageNode: Node<IProvenanceFlowchartNodeData> = {
                id: `${node.idx}.storage`,
                type: EProvenanceFlowchartType.STORAGE,
                data: {
                    node: node,
                    selected: {
                        data: dataset,
                        type: EProvenanceFlowchartSelected.DATASET,
                    },
                },
                position: { x: 0, y: 0 },
                width: NODE_WIDTH,
                height: NODE_HEIGHT,
            };

            nodes.push(newStorageNode);
            dagreGraph.setNode(newStorageNode.id, { ...newStorageNode } as dagre.Label);

            const newEdge: Edge<IProv['edges'][0]> = {
                id: `${newStorageNode.id}-${newNode.id}`,
                source: `${newStorageNode.id.toString()}`,
                sourceHandle: `${newStorageNode.id.toString()}-source`,
                target: `${newNode.id.toString()}`,
                targetHandle: `${newNode.id.toString()}-target`,
                type: 'default',
                style: { stroke: 'darkgray', strokeWidth: '2px' },
            };
            edges.push(newEdge);
            dagreGraph.setEdge(newEdge.source, newEdge.target);
        }
    });

    prov?.edges?.forEach((edge) => {
        if (edge.from === undefined || edge.to === undefined) return;
        if (edge._shortcutEdges) return;
        // if (edge._shortcutEdges && edge._simplified) return;

        const newEdge: Edge<IProv['edges'][0]> = {
            id: `${edge.from}-${edge.to}`,
            source: `${edge.from.toString()}`,
            sourceHandle: `${edge.from.toString()}-source`,
            target: `${edge.to.toString()}`,
            targetHandle: `${edge.to.toString()}-target`,
            data: edge,
            type: 'default',
            style: { stroke: 'darkgray', strokeWidth: '2px' },
        };
        edges.push(newEdge);
        dagreGraph.setEdge(newEdge.source, newEdge.target);
    });

    dagre.layout(dagreGraph);

    const { layoutedEdges, layoutedNodes } = getLayoutedElements(dagreGraph, nodes, edges, 'TB');

    return {
        nodes: layoutedNodes,
        edges: layoutedEdges,
    };
};

export const toUserFriendlyServiceName = (serviceName: string) => {
    if (serviceName === 'brainlife/app-noop') {
        return 'noop';
    } else if (serviceName.startsWith('brainlife/')) {
        return serviceName.substring(10);
    } else if (serviceName.startsWith('brain-life/')) {
        return serviceName.substring(11);
    } else {
        return serviceName;
    }
};
