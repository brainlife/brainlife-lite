import { getLayoutedElements } from '@/components/Flowchart/Flowchart.utils';
import { IProv, IProvDatasetNode, IProvTaskNode } from '@/hooks/useGetDatasetProvenance';
import { IDataset } from '@/models/Dataset.model';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node } from 'reactflow';
import {
    EProvenanceFlowchartSelected,
    EProvenanceFlowchartType,
    IProvenanceFlowchartNodeData,
} from './DatasetModalProvenance.types';

export const NODE_HEIGHT = 600;
export const NODE_WIDTH = 750;
export const MAX_NUM_OF_LINES = 4;

export const createGraphFromProv = (prov: IProv | undefined, dataset: IDataset | undefined | null) => {
    if (!dataset) throw new Error('No dataset selected');
    if (!prov) return { nodes: [], edges: [] };

    // deep copy as we are modifying the objects
    const provNodes = (prov?.nodes || []).map((n) => ({ ...n }));
    const provEdges = (prov?.edges || []).map((e) => ({ ...e }));

    const nodeIdxMap: { [key: number]: IProv['nodes'][0] } = {};
    const edgeIdxMap: { [key: number]: IProv['edges'][0] } = {};

    provNodes.forEach((node) => {
        if (node.idx === undefined || node.idx === null) return;
        nodeIdxMap[node.idx] = node;
    });
    provEdges.forEach((edge) => {
        if (edge.idx === undefined || edge.idx === null) return;
        edgeIdxMap[edge.idx] = edge;
    });

    const nodes: Node<IProvenanceFlowchartNodeData>[] = [];
    const edges: Edge<IProv['edges'][0]>[] = [];

    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({
        // Direction for rank nodes. Can be TB, BT, LR, or RL, where T = top, B = bottom, L = left, and R = right.
        rankdir: 'LR',
        // Number of pixels between each rank in the layout.
        ranksep: 400,
        // Number of pixels that separate nodes horizontally in the layout.
        nodesep: 100,
        // Alignment for rank nodes. Can be UL, UR, DL, or DR, where U = up, D = down, L = left, and R = right.
        align: 'DL',
    });

    provNodes.forEach((node) => {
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
            style: { zIndex: 9 },
            width: NODE_WIDTH,
            height: NODE_HEIGHT,
        };
        nodes.push(newNode);
        dagreGraph.setNode(newNode.id, { ...newNode } as dagre.Label);

        // app-noop usually represents a data upload that occurred either from the CLI (bl-bids-upload) or from the warehouse UI (uploader.vue).
        // If there is an app-noop, we want to turn it into a dataset node and add a user node to the graph showing who did the upload
        const typedProvTaskNode = newNode.data.node as IProvTaskNode;
        if (
            typedProvTaskNode.type === 'task' &&
            !!typedProvTaskNode.service &&
            typedProvTaskNode.user &&
            (typedProvTaskNode.service === 'brainlife/app-noop' ||
                typedProvTaskNode.service === 'soichih/sca-service-noop')
        ) {
            const userNode: Node<IProvenanceFlowchartNodeData> = {
                id: `${node.idx}.user`,
                type: EProvenanceFlowchartType.USER,
                data: {
                    node: node,
                    selected: {
                        data: dataset,
                        type: EProvenanceFlowchartSelected.DATASET,
                    },
                },
                position: { x: 0, y: 0 },
                style: { zIndex: 9 },
                width: NODE_WIDTH,
                height: NODE_HEIGHT,
            };
            nodes.push(userNode);
            dagreGraph.setNode(userNode.id, { ...userNode } as dagre.Label);

            const newEdge: Edge<IProv['edges'][0]> = {
                id: `${userNode.id}-${newNode.id}`,
                source: `${userNode.id.toString()}`,
                sourceHandle: `${userNode.id.toString()}-source`,
                target: `${newNode.id.toString()}`,
                targetHandle: `${newNode.id.toString()}-target`,
                type: 'default',
                style: { stroke: 'lightgray', strokeWidth: '10px', zIndex: 1 },
            };
            edges.push(newEdge);
            dagreGraph.setEdge(newEdge.source, newEdge.target);
        } else if (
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
                style: { zIndex: 9 },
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
                style: { stroke: 'lightgray', strokeWidth: '20px', zIndex: 1 },
            };
            edges.push(newEdge);
            dagreGraph.setEdge(newEdge.source, newEdge.target);

            // we want to change the edge to point from app-archive to the storage node instead of the dataset
            // if () // node.service is app-archive, then set edge.to = newStorageNode.id
            const edgesToThisNode = provEdges.filter((e) => (e.to || undefined) === (node.idx || null));
            edgesToThisNode.forEach((e) => {
                if (e.from === undefined) return;
                const fromNode = nodeIdxMap[e.from];
                if (!fromNode) return;

                if (fromNode.type === 'task' && (fromNode as IProvTaskNode)?.service === 'brainlife/app-archive') {
                    e.to = newStorageNode.id;
                }
            });
        }
    });

    provEdges.forEach((edge) => {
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
            style: { stroke: 'lightgray', strokeWidth: '20px', zIndex: 1 },
        };
        edges.push(newEdge);
        dagreGraph.setEdge(newEdge.source, newEdge.target);
    });

    dagre.layout(dagreGraph);

    const { layoutedEdges, layoutedNodes } = getLayoutedElements(dagreGraph, nodes, edges, 'LR');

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
