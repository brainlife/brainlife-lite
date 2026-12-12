import { IProv, IProvDatasetNode, IProvOutputNode, IProvTaskNode } from '@/domains/dataset/useGetDatasetProvenance';
import { IDataset } from '@/domains/dataset/Dataset.model';
import * as dagre from '@dagrejs/dagre';
import { Edge, MarkerType, Node, Position } from 'reactflow';
import {
    EProvenanceFlowchartSelected,
    EProvenanceFlowchartType,
    IProvenanceFlowchartNodeData,
} from './DatasetProvenanceGraph.types';
import { IApp } from '@/domains/app/App.model';
import { ITask } from '@/domains/instance/Instance.model';

export const NODE_SIZE = 80;
export const MAX_NUM_OF_LINES = 4;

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

const isNoop = (serviceName: string) => {
    return serviceName === 'brainlife/app-noop' || serviceName === 'soichih/sca-service-noop';
};

const deepCopy = <T>(obj: T[]): T[] => {
    return JSON.parse(JSON.stringify(obj));
};

const getLayoutedElements = (
    dagreGraph: dagre.graphlib.Graph,
    nodes: Node[],
    edges: Edge[],
    handlePosition: 'TB' | 'LR'
) => {
    const layoutedNodes = nodes.map((node) => {
        if (node.hidden) return node;
        if (node.data?.ignoreLayout) return node;
        const nodeWithPosition = dagreGraph.node(node.id);
        const newNode = {
            ...node,
            targetPosition: handlePosition === 'TB' ? Position.Top : Position.Left,
            sourcePosition: handlePosition === 'TB' ? Position.Bottom : Position.Right,
            position: {
                // We are shifting the dagre node position (anchor=center center) to the top left
                // so it matches the React Flow node anchor point (top left).
                x: nodeWithPosition.x - (node.width as number) / 2,
                y: nodeWithPosition.y - (node.height as number) / 2,
            },
        };
        return newNode;
    });

    const layoutedEdges = edges.map((edge) => {
        dagreGraph.setEdge(edge.source as string, edge.target as string);
        return edge;
    });

    return {
        layoutedNodes,
        layoutedEdges,
    };
};

const createMappingFromList = <T extends { idx?: number | string }>(objs: T[]) => {
    const idxMap: { [key: number | string]: T } = {};
    objs.forEach((obj) => {
        if (obj.idx === undefined || obj.idx === null) return;
        idxMap[obj.idx] = obj;
    });
    return idxMap;
};

const createNewDagreGraph = () => {
    const dagreGraph = new dagre.graphlib.Graph({ multigraph: true });
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({
        // Direction for rank nodes. Can be TB, BT, LR, or RL, where T = top, B = bottom, L = left, and R = right.
        rankdir: 'LR',
        // Number of pixels between each rank in the layout.
        ranksep: 180,
        // Number of pixels that separate nodes horizontally in the layout.
        nodesep: 80,
        // Alignment for rank nodes. Can be UL, UR, DL, or DR, where U = up, D = down, L = left, and R = right.
        align: 'DL',
    });
    return dagreGraph;
};

const buildGraph = (prov: IProv, selectedItem: IApp | ITask | IDataset, selectedType: EProvenanceFlowchartSelected) => {
    // deep copy as we are modifying the objects
    const provNodesDeepCopy = deepCopy(prov?.nodes || []);
    const provEdgesDeepCopy = deepCopy(prov?.edges || []);

    const nodeIdxMap = createMappingFromList(provNodesDeepCopy);

    const nodes: Node<IProvenanceFlowchartNodeData>[] = [];
    const edges: Edge<IProv['edges'][0]>[] = [];

    const dagreGraph = createNewDagreGraph();

    provNodesDeepCopy.forEach((node) => {
        if (node.idx === undefined) return;

        const newNode: Node<IProvenanceFlowchartNodeData> = {
            id: node.idx.toString(),
            type: node.type === 'output' ? EProvenanceFlowchartType.OUTPUT : node.type,
            data: {
                node: node,
                selected: {
                    data: selectedItem,
                    type: selectedType,
                },
            },
            position: { x: 0, y: 0 },
            style: { zIndex: 9 },
            width: NODE_SIZE,
            height: NODE_SIZE,
        };
        nodes.push(newNode);
        dagreGraph.setNode(newNode.id, { ...newNode } as dagre.Label);

        // app-noop usually represents a data upload that occurred either from the CLI (bl-bids-upload) or from the warehouse UI (uploader.vue).
        // If there is an app-noop, we want to turn it into a dataset node and add a user node to the graph showing who did the upload
        const typedProvTaskNode = newNode.data.node as IProvTaskNode;
        if (
            typedProvTaskNode.type === 'task' &&
            typedProvTaskNode.service &&
            typedProvTaskNode.user &&
            isNoop(typedProvTaskNode.service)
        ) {
            const userNode: Node<IProvenanceFlowchartNodeData> = {
                id: `${node.idx}.user`,
                type: EProvenanceFlowchartType.USER,
                data: {
                    node: {
                        ...node,
                        idx: `${node.idx}.user`,
                    },
                    selected: {
                        data: selectedItem,
                        type: selectedType,
                    },
                },
                position: { x: 0, y: 0 },
                style: { zIndex: 9 },
                width: NODE_SIZE,
                height: NODE_SIZE,
            };
            nodes.push(userNode);
            dagreGraph.setNode(userNode.id, { ...userNode } as dagre.Label);

            const newUserNodeEdge: Edge<IProv['edges'][0]> = {
                id: `${userNode.id}-${newNode.id}`,
                source: `${userNode.id.toString()}`,
                sourceHandle: `${userNode.id.toString()}-source`,
                target: `${newNode.id.toString()}`,
                targetHandle: `${newNode.id.toString()}-target`,
                type: 'default',
                labelStyle: { fontSize: '6rem', fill: 'gray' },
                style: { stroke: 'lightgray', strokeWidth: '3px', zIndex: 1 },
                data: {
                    from: userNode.id,
                    idx: `${userNode.id}-${newNode.id}`,
                    outputId: 'user',
                    to: newNode.id,
                },
            };
            edges.push(newUserNodeEdge);
            dagreGraph.setEdge(newUserNodeEdge.source, newUserNodeEdge.target, {}, newUserNodeEdge.id);
        } else if (
            node.type === 'dataset' &&
            (node as IProvDatasetNode).storage &&
            (node as IProvDatasetNode).storage !== 'copy'
        ) {
            const newStorageNode: Node<IProvenanceFlowchartNodeData> = {
                id: `${node.idx}.storage`,
                type: EProvenanceFlowchartType.STORAGE,
                data: {
                    node: {
                        ...node,
                        idx: `${node.idx}.storage`,
                    },
                    selected: {
                        data: selectedItem,
                        type: EProvenanceFlowchartSelected.DATASET,
                    },
                },
                position: { x: 0, y: 0 },
                style: { zIndex: 9 },
                width: NODE_SIZE,
                height: NODE_SIZE,
            };

            nodes.push(newStorageNode);
            dagreGraph.setNode(newStorageNode.id, { ...newStorageNode } as dagre.Label);

            const newStorageNodeEdge: Edge<IProv['edges'][0]> = {
                id: `${newStorageNode.id}-${newNode.id}`,
                source: `${newStorageNode.id.toString()}`,
                sourceHandle: `${newStorageNode.id.toString()}-source`,
                target: `${newNode.id.toString()}`,
                targetHandle: `${newNode.id.toString()}-target`,
                type: 'default',
                labelStyle: { fontSize: '6rem', fill: 'gray' },
                style: { stroke: 'lightgray', strokeWidth: '3px', zIndex: 1 },
                data: {
                    from: newStorageNode.id,
                    idx: `${newStorageNode.id}-${newNode.id}`,
                    outputId: 'storage',
                    to: newNode.id,
                },
            };
            edges.push(newStorageNodeEdge);
            dagreGraph.setEdge(newStorageNodeEdge.source, newStorageNodeEdge.target, {}, newStorageNodeEdge.id);

            // previously the edge goes from app-archive to the dataset. However,  we want to change the edge to
            // point from app-archive to the storage node we just created, and then to the dataset.
            const edgesToThisNode = provEdgesDeepCopy.filter((e) => (e.to || undefined) === (node.idx || null));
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

    provEdgesDeepCopy.forEach((edge) => {
        if (edge.from === undefined || edge.to === undefined) return;

        const newEdge: Edge<IProv['edges'][0]> = {
            id: `${edge.idx}`,
            source: `${edge.from.toString()}`,
            sourceHandle: `${edge.from.toString()}-source`,
            target: `${edge.to.toString()}`,
            targetHandle: `${edge.to.toString()}-target`,
            data: edge,
            labelStyle: { fontSize: '6rem', fill: 'gray' },
            type: 'default',
            style: { stroke: 'lightgray', strokeWidth: '3px', zIndex: 1 },
        };

        edges.push(newEdge);
        dagreGraph.setEdge(newEdge.source, newEdge.target, {}, newEdge.id);
    });

    return { nodes, edges, dagreGraph };
};

export const createProvenanceGraph = (
    prov: IProv | undefined,
    selectedItem: IApp | ITask | IDataset | undefined | null,
    selectedType: EProvenanceFlowchartSelected
) => {
    if (!selectedItem) throw new Error('No dataset selected');
    if (!prov) return { nodes: [], edges: [] };

    const { nodes, edges, dagreGraph } = buildGraph(prov, selectedItem, selectedType);
    const graphEdges: Edge<IProv['edges'][0]>[] = [];
    edges.forEach((edge) => {
        const edgeWithMarkerEnd = {
            ...edge,
            deletable: false,
            focusable: false,
            interactionWidth: 0,
            style: { ...edge.style, pointerEvents: 'none' as const },
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 15,
                height: 35,
                color: 'var(--mui-palette-primary-main) !important',
            },
        };

        if (edgeWithMarkerEnd.data?._shortcutEdges) {
            dagreGraph.removeEdge(edgeWithMarkerEnd.source, edgeWithMarkerEnd.target);
            graphEdges.push({ ...edgeWithMarkerEnd, hidden: true });
        } else {
            graphEdges.push(edgeWithMarkerEnd);
        }
    });

    dagre.layout(dagreGraph);
    const { layoutedEdges, layoutedNodes } = getLayoutedElements(dagreGraph, nodes, graphEdges, 'LR');

    return {
        nodes: layoutedNodes,
        edges: layoutedEdges,
    };
};

const isLeafNode = (node: Node<IProvenanceFlowchartNodeData>, allEdges: Edge<IProv['edges'][0]>[]) => {
    // check that there is no edge going from this node
    return !allEdges.some((edge) => {
        if (edge.data?.from === undefined) return false;
        return edge.data.from === node.data.node.idx;
    });
};

const isSelectedItem = (
    selectedItem: IApp | ITask | IDataset,
    selectedType: EProvenanceFlowchartSelected,
    node: Node<IProvenanceFlowchartNodeData>
) => {
    switch (selectedType) {
        case EProvenanceFlowchartSelected.APP: {
            if (node.data.node.type !== 'task') return false;
            const typedSelectedItem = selectedItem as IApp;
            const typedNode = node.data.node as IProvTaskNode;
            if (!typedSelectedItem._id || !typedNode.appId) return false;
            return typedSelectedItem._id === typedNode.appId;
        }
        case EProvenanceFlowchartSelected.DATASET: {
            if (node.data.node.type !== 'output') return false;
            const typedSelectedItem = selectedItem as IDataset;
            const typedNode = node.data.node as IProvOutputNode;
            const datasetTaskId = typedSelectedItem?.prov?.task_id || typedSelectedItem?.prov?.task?._id;
            const datasetOutputId = typedSelectedItem?.prov?.output_id;
            if (!typedSelectedItem._id || !typedNode._taskId || !datasetTaskId || !datasetOutputId) return false;
            return typedNode._taskId === datasetTaskId && typedNode.outputId === datasetOutputId;
        }
        case EProvenanceFlowchartSelected.TASK: {
            if (node.data.node.type !== 'task') return false;
            const typedSelectedItem = selectedItem as ITask;
            const typedNode = node.data.node as IProvTaskNode;
            if (!typedSelectedItem._id || !typedNode.taskId) return false;
            return typedSelectedItem._id === typedNode.taskId;
        }
    }
};

const hasEdge = <T extends Edge<{ from?: number | string; to?: number | string }>>(edge: T, edges: T[]): boolean => {
    if (edge.data?.from === undefined || edge.data?.to === undefined) return false;
    return edges.some((e) => {
        if (e.data?.from === undefined || e.data?.to === undefined) return false;
        return e.data.from === edge.data!.from && e.data.to === edge.data!.to;
    });
};

export const createSimpleProvenanceGraph = (
    prov: IProv | undefined,
    selectedItem: IApp | ITask | IDataset | undefined | null,
    selectedType: EProvenanceFlowchartSelected
) => {
    if (!selectedItem) throw new Error('No dataset selected');
    if (!prov) return { nodes: [], edges: [] };

    const { nodes: allNodes, edges: allEdges, dagreGraph } = buildGraph(prov, selectedItem, selectedType);
    const simpleGraphNodes: Node<IProvenanceFlowchartNodeData>[] = [];
    const simpleGraphEdges: Edge<IProv['edges'][0]>[] = [];
    const nodeIdxMap = createMappingFromList(allNodes.map((n) => n.data.node));
    allNodes.forEach((node) => {
        // counterintuitively, nodes marked as simplified are ones that we can remove/ignore if we simply want to show the simple graph
        if (node.data.node._simplified || !node.data.node._important) {
            dagreGraph.removeNode(node.id);
            simpleGraphNodes.push({
                ...node,
                hidden: true,
            });
            return;
        }

        // remove all leaf nodes that are NOT this selected item
        if (isLeafNode(node, allEdges) && !isSelectedItem(selectedItem, selectedType, node)) {
            dagreGraph.removeNode(node.id);
            simpleGraphNodes.push({
                ...node,
                hidden: true,
            });
            return;
        } else {
            if (node.type === 'task' && isNoop((node.data.node as IProvTaskNode)?.service || '')) {
                const outgoingEdgeToDataset = allEdges
                    .filter((edge) => edge.source === node.id)
                    .find((e) => !!e.data?._dataset);
                if (!outgoingEdgeToDataset) return;

                const datasetNode = nodeIdxMap[outgoingEdgeToDataset.data?._dataset || ''];
                if (!datasetNode) return;

                simpleGraphNodes.push({
                    ...node,
                    type: EProvenanceFlowchartType.DATASET,
                    data: {
                        ...node.data,
                        node: datasetNode,
                    },
                });
            } else {
                simpleGraphNodes.push(node);
            }
        }
    });

    allEdges.forEach((edge) => {
        if (edge.data?._simplified || hasEdge(edge, simpleGraphEdges)) {
            dagreGraph.removeEdge(edge.source, edge.target, edge.id);
            simpleGraphEdges.push({
                ...edge,
                hidden: true,
            });
            return;
        }

        simpleGraphEdges.push({
            ...edge,
            markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 15,
                height: 35,
                color: 'var(--mui-palette-primary-main) !important',
            },
            type: 'simpleGraphEdge',
        });
    });

    dagre.layout(dagreGraph);
    const { layoutedEdges, layoutedNodes } = getLayoutedElements(dagreGraph, simpleGraphNodes, simpleGraphEdges, 'LR');

    return {
        nodes: layoutedNodes,
        edges: layoutedEdges,
    };
};
