/* eslint-disable no-case-declarations */

import { getHeight } from '@/components/Flowchart/Flowchart.helpers';
import {
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    FlowchartNodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@/components/Flowchart/Flowchart.types';
import {
    createAppRuleIdentifier,
    createDatatypeIdentifier,
} from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IApp, IAppConfig } from '@/models/App.model';
import { ETaskStatus, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { generateDatatypeId } from '@/utils/Datatype.helpers';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node, Position } from 'reactflow';
import { EDefaultBrainlifeServices } from '../ProjectWorkflow.types';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';

export function constructDatatypeNode(
    output: { datatype?: string; datatype_tags?: string[]; id?: string },
    nodeIdsSet: Set<string>
) {
    const datatypeId = output.datatype;
    if (!datatypeId || typeof datatypeId !== 'string' || !output.id) return;
    // we want to use a datatype id that is unique based on the datatype and datatype tags
    const generatedDatatypeId = createDatatypeIdentifier(datatypeId, output.datatype_tags || []);
    if (nodeIdsSet.has(generatedDatatypeId)) return undefined;
    const node: Node<INodeDatatypeData> = {
        id: generatedDatatypeId,
        type: FlowchartNodeType.DatatypeNode,
        data: {
            datatypeIdentifier: generatedDatatypeId,
            datatypeId: datatypeId,
            datatypeTags: output.datatype_tags || [],
            nodeType: FlowchartNodeType.DatatypeNode,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH,
        height: getHeight(FlowchartNodeType.DatatypeNode),
    };
    return node;
}

export function constructAppNode(appId: string, appConfigs: IAppConfig, nodeIdsSet: Set<string>) {
    // set app as node
    if (!appId || typeof appId !== 'string') return;
    const generatedAppId = createAppRuleIdentifier(appId, appConfigs);
    if (nodeIdsSet.has(generatedAppId)) return undefined;
    const node: Node<INodeAppData> = {
        id: generatedAppId,
        type: FlowchartNodeType.AppNode,
        data: {
            appId: appId,
            appRuleIdentifier: generatedAppId,
            appConfig: appConfigs,
            nodeType: FlowchartNodeType.AppNode,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(FlowchartNodeType.AppNode),
    };
    nodeIdsSet.add(generatedAppId);
    return node;
}

export function constructInputEdgeNode(
    appId: string,
    inputOutput: ITaskInput | IApp['inputs'][0],
    edgesIdSet: Set<string>
) {
    const dataNodeId = createDatatypeIdentifier(inputOutput.datatype as string, inputOutput.datatype_tags || []);
    const edgeId = `${dataNodeId}->${appId}`;
    if (edgesIdSet.has(edgeId)) return undefined;
    const edge: Edge<IEdgeData> = {
        id: edgeId,
        source: dataNodeId,
        sourceHandle: `${dataNodeId}:output`,
        target: appId,
        targetHandle: `${appId}:input`,
        data: {
            sourceId: dataNodeId,
            sourceNodeType: FlowchartNodeType.DatatypeNode,
            targetId: appId,
            targetNodeType: FlowchartNodeType.AppNode,
            nodeType: FlowchartNodeType.Edge,
        },
        type: 'default',
        style: { stroke: 'darkgray', strokeWidth: '2px' },
    };
    edgesIdSet.add(edgeId);
    return edge;
}

export function constructOutputEdgeNode(
    appId: string,
    output: ITaskOutput | IApp['outputs'][0],
    edgesIdSet: Set<string>
) {
    const dataNodeId = createDatatypeIdentifier(output.datatype as string, output.datatype_tags || []);
    const edgeId = `${dataNodeId}->${appId}`;
    if (edgesIdSet.has(edgeId)) return undefined;
    const edge: Edge<IEdgeData> = {
        id: edgeId,
        source: appId,
        sourceHandle: `${appId}:output`,
        target: dataNodeId,
        targetHandle: `${dataNodeId}:input`,
        data: {
            sourceId: appId,
            sourceNodeType: FlowchartNodeType.AppNode,
            targetId: dataNodeId,
            targetNodeType: FlowchartNodeType.DatatypeNode,
            nodeType: FlowchartNodeType.Edge,
        },
        type: 'default',
        style: { stroke: 'darkgray', strokeWidth: '2px' },
    };
    edgesIdSet.add(edgeId);
    return edge;
}

export function constructAppNodesFromPipeline(
    dagreGraph: dagre.graphlib.Graph,
    instancesAndTasks: IInstanceAndTasks[],
    edgeType?: 'default' | 'smoothstep' | 'straight' | 'step'
) {
    const nodes: Node[] = [];
    const nodeIdsSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];

    instancesAndTasks.forEach(({ tasks }) => {
        tasks.forEach((task) => {
            if (task.status === ETaskStatus.REMOVED) return;

            // construct and add datatype nodes
            (task.config?._outputs || []).forEach((output) => {
                if (task.status === ETaskStatus.FAILED) return;
                const outputNode = constructDatatypeNode(output, nodeIdsSet);
                if (!outputNode) return; // node already exists

                nodes.push(outputNode);
                nodeIdsSet.add(outputNode.id);
                dagreGraph.setNode(outputNode.id, {
                    ...outputNode,
                } as dagre.Label);
            });

            // construct and add app nodes
            const appNode = constructAppNode(task.config?._app as string, task.config as IAppConfig, nodeIdsSet);
            if (!appNode) return; // node already exists
            nodes.push(appNode);
            nodeIdsSet.add(appNode.id);
            dagreGraph.setNode(appNode.id, {
                ...appNode,
            } as dagre.Label);
        });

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
                    id: `${generatedId}->${appNodeId}`,
                    source: generatedId,
                    sourceHandle: `${generatedId}:output`,
                    target: appNodeId,
                    targetHandle: `${appNodeId}:input`,
                    data: {
                        sourceId: datatypeId,
                        sourceNodeType: FlowchartNodeType.DatatypeNode,
                        targetId: appNodeId,
                        targetNodeType: FlowchartNodeType.AppNode,
                        nodeType: FlowchartNodeType.Edge,
                    },
                    type: edgeType || 'default',
                };
                edges.push(edge);
                dagreGraph.setEdge(edge.source as string, edge.target as string);
            });

            (task.config?._outputs || []).forEach((output) => {
                const datatypeId = output.datatype;
                if (!datatypeId) return;

                const generatedId = generateDatatypeId(datatypeId, output.datatype_tags || []);

                const edge: Edge<IEdgeData> = {
                    id: `${appNodeId}->${generatedId}`,
                    source: appNodeId,
                    sourceHandle: `${appNodeId}:output`,
                    target: generatedId,
                    targetHandle: `${generatedId}:input`,
                    data: {
                        sourceId: appNodeId,
                        sourceNodeType: FlowchartNodeType.AppNode,
                        targetId: datatypeId,
                        targetNodeType: FlowchartNodeType.DatatypeNode,
                        nodeType: FlowchartNodeType.Edge,
                    },
                    type: edgeType,
                };
                edges.push(edge);
                dagreGraph.setEdge(edge.source as string, edge.target as string);
            });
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
