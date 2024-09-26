import { FlowchartNodeType, IEdgeData, IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import {
    constructAppNode,
    constructDatatypeNode,
    constructInputEdgeNode,
    constructOutputEdgeNode,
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
        ruleId: string | undefined;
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

    const allTasks = instancesTasks
        .reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[])
        .filter((t) => t.status !== ETaskStatus.REMOVED);

    // this iteration will generate all the datatype nodes including those added by the stager
    allTasks.forEach((task) => {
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
            nodes.push(inputNode);
            dagreGraph.setNode(inputNode.id, {
                ...inputNode,
            } as dagre.Label);
        });
    });

    uniqueAppNodes.forEach(({ appId, appConfig, appInputs, appOutputs }) => {
        const appNode = constructAppNode(appId, appConfig, nodesSet);
        if (!appNode) return;

        nodesSet.add(appNode.id);
        nodes.push(appNode);
        dagreGraph.setNode(appNode.id, {
            ...appNode,
        } as dagre.Label);

        // instead of iterating over appInpouts, we iterate over all tasks and their inputs for a specific app identififer.
        // this is because the taskinputs map to the specific data type and its tags while the app inputs just reference some generic data type
        const tasksForThisAppNode = allTasks.filter((task) => {
            return task.appRuleIdentifier === appNode.id;
        });

        if (tasksForThisAppNode.length === 0) {
            // app has no tasks, we need to create datatype nodes and edges from the app inputs/outputs
            appInputs.forEach((input) => {
                const datatypeNode = constructDatatypeNode(
                    {
                        id: input.id,
                        datatype: input.datatype as string,
                        datatype_tags: input.datatype_tags,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);

                const edgeNode = constructInputEdgeNode(appNode.id, input, edgesSet);
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
            appOutputs.forEach((output) => {
                const datatypeNode = constructDatatypeNode(
                    {
                        id: output.id,
                        datatype: output.datatype as string,
                        datatype_tags: output.datatype_tags,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);

                const edgeNode = constructOutputEdgeNode(appNode.id, output, edgesSet);
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
        } else {
            tasksForThisAppNode.forEach((task) => {
                (task.config?._inputs || []).forEach((input) => {
                    const edgeNode = constructInputEdgeNode(appNode.id, input, edgesSet);
                    if (!edgeNode) return;
                    edges.push(edgeNode);
                    edgesSet.add(edgeNode.id);
                    dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
                });

                (task.config?._outputs || []).forEach((output) => {
                    const edgeNode = constructOutputEdgeNode(appNode.id, output, edgesSet);
                    if (!edgeNode) return;
                    edges.push(edgeNode);
                    edgesSet.add(edgeNode.id);
                    dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
                });
            });
        }

        // (appOutputs || []).forEach((output) => {
        //     const outputNode = constructDatatypeNode(
        //         {
        //             datatype: output.datatype as string,
        //             id: output.id,
        //             datatype_tags: output.datatype_tags,
        //         },
        //         nodesSet
        //     );
        //     if (!outputNode) return;
        //     nodesSet.add(outputNode.id);
        //     nodes.push(outputNode);
        //     dagreGraph.setNode(outputNode.id, {
        //         ...outputNode,
        //     } as dagre.Label);
        // });
        // (appInputs || []).forEach((input) => {
        //     const inputNode = constructDatatypeNode(
        //         {
        //             id: input.id,
        //             datatype: input.datatype as string,
        //             datatype_tags: input.datatype_tags,
        //         },
        //         nodesSet
        //     );
        //     if (!inputNode) return;
        //     nodesSet.add(inputNode.id);
        //     nodes.push(inputNode);
        //     if (!inputNode) return;
        //     dagreGraph.setNode(inputNode.id, {
        //         ...inputNode,
        //     } as dagre.Label);
        // });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}
