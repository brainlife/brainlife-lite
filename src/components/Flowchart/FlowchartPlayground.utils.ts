import { IInstanceAndTasks } from '@/hooks/instanceTasksCompositeQueries';
import { EBrainlifeServiceName, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { createDatatypeIdentifier } from '@/utils/Datatype.helpers';
import { getId } from '@/utils/common';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node } from 'reactflow';
import {
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    IPlaygroundDatatypeNodeData,
    IPlaygroundTaskNodeData,
} from './Flowchart.types';
import { constructInputEdge, constructOutputEdge, getHeight } from './Flowchart.utils';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';

export function constructPlaygroundDatatypeNode(
    isOutput: boolean,
    inputOrOutputConfig: ITaskInput | ITaskOutput,
    taskId: string,
    nodeIdsSet: Set<string>
) {
    const datatypeId = getId(inputOrOutputConfig.datatype);
    if (!datatypeId || typeof datatypeId !== 'string' || !inputOrOutputConfig?.id) return;
    // we want to use a datatype id that is unique based on the datatype and datatype tags
    const generatedDatatypeId = createDatatypeIdentifier(datatypeId, inputOrOutputConfig.datatype_tags || [], taskId);
    if (nodeIdsSet.has(generatedDatatypeId)) return undefined;
    const node: Node<IPlaygroundDatatypeNodeData> = {
        id: generatedDatatypeId,
        type: FlowchartNodeType.PlaygroundDatatypeNode,
        data: {
            isOutput,
            taskId,
            config: inputOrOutputConfig,
            nodeType: ENodeType.DATATYPE,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH,
        height: getHeight(ENodeType.DATATYPE),
    };
    nodeIdsSet.add(generatedDatatypeId);
    return node;
}

export function constructPlaygroundAppNode(task: ITask, nodeIdsSet: Set<string>) {
    // set app as node
    if (!task._id || typeof task._id !== 'string') return;
    if (nodeIdsSet.has(task._id || '')) return undefined;
    const node: Node<IPlaygroundTaskNodeData> = {
        id: task._id,
        type: FlowchartNodeType.PlaygroundTaskNode,
        data: {
            task,
            nodeType: ENodeType.TASK_OR_RULE,
        },
        position: { x: 0, y: 0 },
        width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
        height: getHeight(ENodeType.TASK_OR_RULE),
    };
    nodeIdsSet.add(task._id);
    return node;
}

export function constructPlaygroundNodesAndEdges(dagreGraph: dagre.graphlib.Graph, instanceTasks: IInstanceAndTasks) {
    const nodes: Node[] = [];
    const nodesSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];
    const edgesSet = new Set<string>();

    instanceTasks.tasks.forEach((task) => {
        (task.config?._outputs || []).forEach((output) => {
            const outputNode = constructPlaygroundDatatypeNode(true, output, task?._id || '', nodesSet);
            if (!outputNode) return;
            nodes.push(outputNode);
            dagreGraph.setNode(outputNode.id, {
                ...outputNode,
            } as dagre.Label);
        });
    });

    instanceTasks.tasks.forEach((task) => {
        if (isSecondaryTaskServiceName(task.service || '') || task.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE)
            return;

        const taskNode = constructPlaygroundAppNode(task, nodesSet);
        if (!taskNode) return;
        nodes.push(taskNode);
        dagreGraph.setNode(taskNode.id, {
            ...taskNode,
        } as dagre.Label);

        (task.config?._inputs || []).forEach((input) => {
            const edgeNode = constructInputEdge(
                taskNode.id,
                input.datatype as string,
                input.datatype_tags || [],
                edgesSet,
                input.task_id
            );
            if (!edgeNode) return;
            edges.push(edgeNode);
            dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
        });

        (task.config?._outputs || []).forEach((output) => {
            const edgeNode = constructOutputEdge(
                taskNode.id,
                output.datatype as string,
                output.datatype_tags || [],
                edgesSet,
                task._id
            );
            if (!edgeNode) return;
            edges.push(edgeNode);
            dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
        });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}
