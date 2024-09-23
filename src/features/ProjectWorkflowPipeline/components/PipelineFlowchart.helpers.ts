import { FlowchartNodeType, IEdgeData, IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import {
    constructAppNode,
    constructDatatypeNode,
} from '@/features/ProjectWorkflowPlayground/components/Flowchart.helpers';
import { IApp, IAppConfig } from '@/models/App.model';
import { ETaskStatus, ITaskConfig } from '@/models/Instance.model';
import * as dagre from '@dagrejs/dagre';
import hash from 'object-hash';
import { Edge, Node } from 'reactflow';
import { IInstanceAndTasks } from '../hooks/useGetInstancesAndTasksFromGroupId';

// this combination of inputs ensures uniqueness across all data types: DatatypeId x DatatypeTags. Multiple datasets may have the same identifier
export function createDatatypeIdentifier(datatypeId: string, datatypeTags: string[]) {
    return hash(
        {
            datatypeId,
            datatypeTags: datatypeTags || [],
        },
        { unorderedArrays: true, unorderedObjects: true }
    );
}

// this combination of inputs ensures uniqueness across all taskData. This is more of a convenience ID - no two taskData items should have the same identifier
export function createTaskDataUniqueIdentifier(
    datasetId: string | undefined,
    taskId: string,
    datatypeId: string,
    datatypeTags: string[]
) {
    return hash({
        datasetId,
        taskId,
        datatypeId,
        datatypeTags,
    });
}

// this combination of inputs ensures uniqueness across all app rules. Multiple tasks may have this same identifier
export function createAppRuleIdentifier(appId: string | undefined, appConfigs: IAppConfig | ITaskConfig | undefined) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newconfig: any = { ...appConfigs };
    for (const key in newconfig) {
        if (newconfig[key] === '') delete newconfig[key];
        if (typeof newconfig[key] === 'string' && newconfig[key].startsWith('..')) delete newconfig[key];
    }
    return hash(
        {
            appId,
            appConfigs: newconfig,
        },
        {
            unorderedArrays: true,
            excludeKeys: (key) => ['_tid', '_outputs', '_inputs', '_rule', '_app', 'input'].includes(key),
        }
    );
}

export function constructNodesFromPipeline(
    dagreGraph: dagre.graphlib.Graph,
    uniqueAppNodes: {
        appId: string;
        appConfig: IAppConfig;
        appInputs: IApp['inputs'];
        appOutputs: IApp['outputs'];
    }[],
    instancesTasks: IInstanceAndTasks[]
) {
    const nodes: Node[] = [];
    const nodesSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];
    const edgesSet = new Set<string>();

    instancesTasks.forEach(({ tasks }) => {
        tasks.forEach((task) => {
            if (task.status === ETaskStatus.REMOVED) return;

            (task.config?._outputs || []).forEach((output) => {
                const outputNode = constructDatatypeNode(
                    {
                        datatype: output.datatype,
                        id: output.id,
                        datatype_tags: output.datatype_tags,
                    },
                    nodesSet
                );
                if (!outputNode) return;
                nodesSet.add(outputNode.id);
                nodes.push(outputNode);
                dagreGraph.setNode(outputNode.id, {
                    ...outputNode,
                } as dagre.Label);
            });
            (task.config?._inputs || []).forEach((input) => {
                const inputNode = constructDatatypeNode(
                    {
                        id: input.id,
                        datatype: input.datatype,
                        datatype_tags: input.datatype_tags,
                    },
                    nodesSet
                );
                if (!inputNode) return;
                nodesSet.add(inputNode.id);
                nodes.push(inputNode);
                if (!inputNode) return;
                dagreGraph.setNode(inputNode.id, {
                    ...inputNode,
                } as dagre.Label);
            });
        });
    });

    const allTasks = instancesTasks.reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[]);
    uniqueAppNodes.forEach(({ appId, appConfig }) => {
        const appNode = constructAppNode(appId, appConfig, nodesSet);
        if (!appNode) return;

        nodesSet.add(appNode.id);
        nodes.push(appNode);
        dagreGraph.setNode(appNode.id, {
            ...appNode,
        } as dagre.Label);

        const tasksForThisAppNode = allTasks.filter((task) => {
            return task.status !== ETaskStatus.REMOVED && task.appRuleIdentifier === appNode.id;
        });

        tasksForThisAppNode.forEach((task) => {
            (task.config?._inputs || []).forEach((input) => {
                const dataNodeId = createDatatypeIdentifier(input.datatype as string, input.datatype_tags || []);
                const edgeId = `${dataNodeId}->${appNode.id}`;
                const edge: Edge<IEdgeData> = {
                    id: edgeId,
                    source: dataNodeId,
                    sourceHandle: `${dataNodeId}:output`,
                    target: appNode.id,
                    targetHandle: `${appNode.id}:input`,
                    data: {
                        sourceId: dataNodeId,
                        sourceNodeType: FlowchartNodeType.DatatypeNode,
                        targetId: appNode.id,
                        targetNodeType: FlowchartNodeType.AppNode,
                        nodeType: FlowchartNodeType.Edge,
                    },
                    type: 'default',
                    style: { stroke: 'darkgray', strokeWidth: '2px' },
                };
                if (edgesSet.has(edgeId)) return;
                edgesSet.add(edgeId);
                edges.push(edge);
                dagreGraph.setEdge(edge.source as string, edge.target as string);
            });

            (task.config?._outputs || []).forEach((output) => {
                const dataNodeId = createDatatypeIdentifier(output.datatype as string, output.datatype_tags || []);
                const edgeId = `${dataNodeId}->${appNode.id}`;
                const edge: Edge<IEdgeData> = {
                    id: edgeId,
                    source: appNode.id,
                    sourceHandle: `${appNode.id}:output`,
                    target: dataNodeId,
                    targetHandle: `${dataNodeId}:input`,
                    data: {
                        sourceId: appNode.id,
                        sourceNodeType: FlowchartNodeType.AppNode,
                        targetId: dataNodeId,
                        targetNodeType: FlowchartNodeType.DatatypeNode,
                        nodeType: FlowchartNodeType.Edge,
                    },
                    type: 'default',
                    style: { stroke: 'darkgray', strokeWidth: '2px' },
                };
                if (edgesSet.has(edgeId)) return;
                edgesSet.add(edgeId);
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
