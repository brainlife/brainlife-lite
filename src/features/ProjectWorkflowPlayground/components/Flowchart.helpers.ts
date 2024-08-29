/* eslint-disable no-case-declarations */

import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    EDefaultBrainlifeServices,
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { generateDatatypeId } from '@/utils/Datatype.helpers';
import * as dagre from '@dagrejs/dagre';
import { IInstance, ITask, ITaskOutput } from '@models/Instance.model';
import { Edge, Node, Position } from 'reactflow';

export const getWidth = (type: FlowchartNodeType) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            return DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING;
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_WIDTH;
    }
};

export const getHeight = (type: FlowchartNodeType, numInputs?: number, numOutputs?: number) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            const numInputsOrDefault = numInputs || 1;
            const numOutputsOrDefault = numOutputs || 1;

            const maxOfInputsAndOutputs =
                numInputsOrDefault > numOutputsOrDefault ? numInputsOrDefault : numOutputsOrDefault;

            // add 1 to account for the heading
            return (maxOfInputsAndOutputs + 1) * (DATATYPE_NODE_HEIGHT + DATATYPE_NODE_PADDING);
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_HEIGHT;
    }
};

function constructDatatypeNode(output: ITaskOutput, nodeIdsSet: Set<string>) {
    const datatypeId = output.datatype;
    if (!datatypeId || typeof datatypeId !== 'string') return;
    // we want to use a datatype id that is unique based on the datatype and datatype tags
    const generatedDatatypeId = generateDatatypeId(datatypeId, output.datatype_tags || []);
    if (nodeIdsSet.has(generatedDatatypeId)) return;
    const node: Node<INodeDatatypeData> = {
        id: generatedDatatypeId,
        type: FlowchartNodeType.DatatypeNode,
        data: {
            nodeType: ENodeType.DATATYPE,
            id: generatedDatatypeId,
            datatypeTags: output.datatype_tags || [],
            datatypeId: output.datatype || '',
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH,
        height: getHeight(FlowchartNodeType.DatatypeNode),
    };
    return node;
}

function constructAppNode(task: ITask, nodeIdsSet: Set<string>) {
    if (!task._id || task.service === EDefaultBrainlifeServices.APPSTAGE || !task.config?._tid) return;
    // set app as node
    const appId = task?.config?._app;
    if (!appId || typeof appId !== 'string') return;

    if (nodeIdsSet.has(appId)) return;

    const node: Node<INodeAppData> = {
        id: task._id,
        type: FlowchartNodeType.AppNode,
        data: {
            appId: appId,
            nodeType: ENodeType.APP,
            id: task._id,
            inputs: (task.config?._inputs || []).map((input) => ({
                isInputOrOutput: 'input',
                datatypeId: input.datatype || '',
                datatypeTags: input.datatype_tags || [],
            })),
            outputs: (task.config?._outputs || []).map((output) => ({
                isInputOrOutput: 'output',
                datatypeId: output.datatype || '',
                datatypeTags: output.datatype_tags || [],
            })),
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(
            FlowchartNodeType.AppNode,
            (task.config?._inputs || []).length,
            (task.config?._outputs || []).length
        ),
    };

    return node;
}

export function constructAppNodesFromPipeline(
    dagreGraph: dagre.graphlib.Graph,
    playground: IProjectPipelinePlayground,
    { instance, tasks }: { instance: IInstance; tasks: ITask[] }
) {
    const nodes: Node[] = [];
    const nodeIdsSet = new Set<string>();

    tasks.forEach((task) => {
        if (task.status === 'removed') return;

        // construct and add datatype nodes
        (task.config?._outputs || []).forEach((output) => {
            const outputNode = constructDatatypeNode(output, nodeIdsSet);
            if (!outputNode) return; // node already exists

            nodes.push(outputNode);
            nodeIdsSet.add(outputNode.id);
            dagreGraph.setNode(outputNode.id, {
                ...outputNode,
            } as dagre.Label);
        });

        // construct and add app nodes
        const appNode = constructAppNode(task, nodeIdsSet);
        if (!appNode) return; // node already exists
        nodes.push(appNode);
        nodeIdsSet.add(appNode.id);
        dagreGraph.setNode(appNode.id, {
            ...appNode,
        } as dagre.Label);
    });

    const edges: Edge<IEdgeData>[] = [];
    tasks.forEach((task) => {
        if (task.status === 'removed') return;
        if (task.service === EDefaultBrainlifeServices.APPSTAGE) return;

        const appNodeId = task?._id;
        if (!appNodeId) return;
        (task.config?._inputs || []).forEach((input) => {
            const datatypeId = input.datatype;
            if (!datatypeId) return;

            const generatedId = generateDatatypeId(datatypeId, input.datatype_tags || []);

            const edge: Edge<IEdgeData> = {
                id: `${generatedId}->${appNodeId}:${generatedId}`,
                source: generatedId,
                sourceHandle: `${generatedId}-output`,
                target: appNodeId,
                targetHandle: `${appNodeId}:${generatedId}-input`,
                data: {
                    sourceId: datatypeId,
                    sourceNodeType: ENodeType.DATATYPE,
                    targetId: appNodeId,
                    targetNodeType: ENodeType.APP,
                },
            };
            edges.push(edge);
            dagreGraph.setEdge(edge.source as string, edge.target as string);
        });

        (task.config?._outputs || []).forEach((output) => {
            const datatypeId = output.datatype;
            if (!datatypeId) return;

            const generatedId = generateDatatypeId(datatypeId, output.datatype_tags || []);

            const edge: Edge<IEdgeData> = {
                id: `${appNodeId}:${generatedId}->${generatedId}`,
                source: appNodeId,
                sourceHandle: `${appNodeId}:${generatedId}-output`,
                target: generatedId,
                targetHandle: `${generatedId}-input`,
                data: {
                    sourceId: appNodeId,
                    sourceNodeType: ENodeType.APP,
                    targetId: datatypeId,
                    targetNodeType: ENodeType.DATATYPE,
                },
            };
            edges.push(edge);
            dagreGraph.setEdge(edge.source as string, edge.target as string);
        });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}

export const getLayoutedElements = (
    dagreGraph: dagre.graphlib.Graph,
    nodes: Node<INodeData>[],
    edges: Edge<IEdgeData>[]
) => {
    const layoutedNodes = nodes.map((node) => {
        if (node.data?.ignoreLayout) return node;
        const nodeWithPosition = dagreGraph.node(node.id);
        const newNode = {
            ...node,
            targetPosition: Position.Left,
            sourcePosition: Position.Right,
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
        layoutedEdges: layoutedEdges,
    };
};
