import { IApp, IDataType } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { createDatatypeIdentifier, tagsMatch } from '@/utils/Datatype.helpers';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node, Position } from 'reactflow';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    INodeAppData,
    INodeDatatypeData,
} from './Flowchart.types';
import { createAppRuleIdentifier } from './FlowchartPlayground.utils';
import { getId } from '@/utils/common';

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

export const isOutputOfThisApp = (app: IApp, datatypeNode: INodeDatatypeData) => {
    return app.outputs.some((appOutput) => {
        const outputDatatypeId = getId(appOutput.datatype);
        if (!outputDatatypeId) return false;
        return (
            outputDatatypeId === datatypeNode.datatypeId &&
            tagsMatch(appOutput.datatype_tags ?? [], datatypeNode.datatypeTags, false)
        );
    });
};

export function constructPlaygroundDatatypeNode(
    output: {
        datatype?: string | IDataType;
        datatype_tags?: string[];
        id?: string;
        datatypeTagsPass: string | undefined;
    },
    nodeIdsSet: Set<string>
) {
    const datatypeId = getId(output.datatype);
    if (!datatypeId || typeof datatypeId !== 'string' || !output.id) return;
    // we want to use a datatype id that is unique based on the datatype and datatype tags
    const generatedDatatypeId = createDatatypeIdentifier(datatypeId, output.datatype_tags || []);
    if (nodeIdsSet.has(generatedDatatypeId)) return undefined;
    const node: Node<INodeDatatypeData> = {
        id: generatedDatatypeId,
        type: FlowchartNodeType.DatatypeNode,
        data: {
            datatypeId: datatypeId,
            datatypeTags: output.datatype_tags || [],
            nodeType: ENodeType.DATATYPE,
            datatypeTagsPass: output.datatypeTagsPass,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH,
        height: getHeight(ENodeType.DATATYPE),
    };
    nodeIdsSet.add(generatedDatatypeId);
    return node;
}

export function constructPipelineDatatypeNode(
    output: {
        datatype?: string | IDataType;
        datatype_tags?: string[];
        id?: string;
        datatypeTagsPass: string | undefined;
    },
    nodeIdsSet: Set<string>
) {
    const datatypeId = getId(output.datatype);
    if (!datatypeId || typeof datatypeId !== 'string' || !output.id) return;
    // we want to use a datatype id that is unique based on the datatype and datatype tags
    const generatedDatatypeId = createDatatypeIdentifier(datatypeId, output.datatype_tags || []);
    if (nodeIdsSet.has(generatedDatatypeId)) return undefined;
    const node: Node<INodeDatatypeData> = {
        id: generatedDatatypeId,
        type: FlowchartNodeType.PipelineDatatypeNode,
        data: {
            datatypeId: datatypeId,
            datatypeTags: output.datatype_tags || [],
            nodeType: ENodeType.DATATYPE,
            datatypeTagsPass: output.datatypeTagsPass,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH,
        height: getHeight(ENodeType.DATATYPE),
    };
    nodeIdsSet.add(generatedDatatypeId);
    return node;
}

export function constructPipelineAppNode(
    ruleId: string,
    appId: string,
    taskConfigs: ITaskConfig,
    nodeIdsSet: Set<string>
) {
    // set app as node
    if (!appId || typeof appId !== 'string') return;
    const generatedAppId = createAppRuleIdentifier(appId, taskConfigs);
    if (nodeIdsSet.has(ruleId)) return undefined;
    const node: Node<INodeAppData> = {
        id: ruleId,
        type: FlowchartNodeType.PipelineAppNode,
        data: {
            ruleId: ruleId,
            appId: appId,
            appRuleIdentifier: generatedAppId,
            config: taskConfigs,
            nodeType: ENodeType.APP,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(ENodeType.APP),
    };
    nodeIdsSet.add(generatedAppId);
    return node;
}

export function constructPlaygroundAppNode(
    ruleId: string | undefined,
    appId: string,
    taskConfigs: ITaskConfig,
    nodeIdsSet: Set<string>
) {
    // set app as node
    if (!appId || typeof appId !== 'string') return;
    const generatedAppId = createAppRuleIdentifier(appId, taskConfigs);
    const appNodeId = ruleId ? ruleId : generatedAppId;
    if (nodeIdsSet.has(appNodeId)) return undefined;
    const node: Node<INodeAppData> = {
        id: appNodeId,
        type: FlowchartNodeType.AppNode,
        data: {
            ruleId: ruleId,
            appId: appId,
            appRuleIdentifier: generatedAppId,
            config: taskConfigs,
            nodeType: ENodeType.APP,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(ENodeType.APP),
    };
    nodeIdsSet.add(generatedAppId);
    return node;
}

export function constructInputEdgeNode(
    appId: string,
    datatypeId: string,
    datatypeTags: string[],
    edgesIdSet: Set<string>
) {
    const dataNodeId = createDatatypeIdentifier(datatypeId, datatypeTags);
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
            sourceNodeType: ENodeType.DATATYPE,
            targetId: appId,
            targetNodeType: ENodeType.APP,
            nodeType: ENodeType.EDGE,
        },
        type: 'default',
        style: { stroke: 'darkgray', strokeWidth: '2px' },
    };
    edgesIdSet.add(edgeId);
    return edge;
}

export function constructOutputEdgeNode(
    appId: string,
    datatype: string | IDataType | undefined,
    datatypeTags: string[],
    edgesIdSet: Set<string>
) {
    const datatypeId = getId(datatype);
    if (!datatypeId) return undefined;

    const dataNodeId = createDatatypeIdentifier(datatypeId, datatypeTags || []);
    const edgeId = `${appId}->${dataNodeId}`;
    if (edgesIdSet.has(edgeId)) return undefined;
    const edge: Edge<IEdgeData> = {
        id: edgeId,
        source: appId,
        sourceHandle: `${appId}:output`,
        target: dataNodeId,
        targetHandle: `${dataNodeId}:input`,
        data: {
            sourceId: appId,
            sourceNodeType: ENodeType.APP,
            targetId: dataNodeId,
            targetNodeType: ENodeType.DATATYPE,
            nodeType: ENodeType.EDGE,
        },
        type: 'default',
        style: { stroke: 'darkgray', strokeWidth: '2px' },
    };
    edgesIdSet.add(edgeId);
    return edge;
}

export const getLayoutedElements = (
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
        layoutedEdges: layoutedEdges,
    };
};
