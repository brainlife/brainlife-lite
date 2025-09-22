import { IDataType } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { getId } from '@/utils/common';
import { createDatatypeIdentifier } from '@/utils/Datatype.helpers';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node, Position } from 'reactflow';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    IPipelineAppNodeData,
} from './Flowchart.types';

export const getWidth = (type: ENodeType) => {
    switch (type) {
        case ENodeType.TASK_OR_RULE:
            return DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING;
        case ENodeType.DATATYPE:
        default:
            return DATATYPE_NODE_WIDTH;
    }
};

export const getHeight = (type: ENodeType) => {
    switch (type) {
        case ENodeType.TASK_OR_RULE:
            return DATATYPE_NODE_HEIGHT * 2;
        case ENodeType.DATATYPE:
        default:
            return DATATYPE_NODE_HEIGHT;
    }
};

export function constructPipelineAppNode(
    ruleId: string,
    appId: string,
    taskConfigs: ITaskConfig,
    nodeIdsSet: Set<string>
) {
    // set app as node
    if (!appId || typeof appId !== 'string') return;
    if (nodeIdsSet.has(ruleId)) return undefined;
    const node: Node<IPipelineAppNodeData> = {
        id: ruleId,
        type: FlowchartNodeType.PipelineAppNode,
        data: {
            ruleId: ruleId,
            appId: appId,
            config: taskConfigs,
            nodeType: ENodeType.TASK_OR_RULE,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(ENodeType.TASK_OR_RULE),
    };
    nodeIdsSet.add(node.id);
    return node;
}

export function constructInputEdge(
    taskOrRuleId: string,
    datatypeId: string,
    datatypeTags: string[],
    edgesIdSet: Set<string>,
    taskId?: string
) {
    const dataNodeId = createDatatypeIdentifier(datatypeId, datatypeTags, taskId);
    const edgeId = `${dataNodeId}->${taskOrRuleId}`;
    if (edgesIdSet.has(edgeId)) return undefined;
    const edge: Edge<IEdgeData> = {
        id: edgeId,
        source: dataNodeId,
        sourceHandle: `${dataNodeId}:output`,
        target: taskOrRuleId,
        targetHandle: `${taskOrRuleId}:input`,
        data: {
            sourceId: dataNodeId,
            sourceNodeType: ENodeType.DATATYPE,
            targetId: taskOrRuleId,
            targetNodeType: ENodeType.TASK_OR_RULE,
            nodeType: ENodeType.EDGE,
        },
        type: 'default',
        style: { stroke: 'darkgray', strokeWidth: '6px' },
    };
    edgesIdSet.add(edgeId);
    return edge;
}

export function constructOutputEdge(
    appId: string,
    datatype: string | IDataType | undefined,
    datatypeTags: string[],
    edgesIdSet: Set<string>,
    taskId?: string,
    shouldArchive?: boolean
) {
    const datatypeId = getId(datatype);
    if (!datatypeId) return undefined;

    const dataNodeId = createDatatypeIdentifier(datatypeId, datatypeTags || [], taskId);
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
            sourceNodeType: ENodeType.TASK_OR_RULE,
            targetId: dataNodeId,
            targetNodeType: ENodeType.DATATYPE,
            nodeType: ENodeType.EDGE,
        },
        type: shouldArchive ? 'default' : 'XEdge',
        style: {
            stroke: shouldArchive ? 'darkgray' : 'var(--mui-palette-secondary-dark)',
            strokeWidth: shouldArchive ? '6px' : '1px',
        },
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
