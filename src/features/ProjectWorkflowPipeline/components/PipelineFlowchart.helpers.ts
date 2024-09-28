import {
    ENodeType,
    IEdgeData,
    IFlowchartTask,
    INodeAppData,
    INodeDatatypeData,
} from '@/components/Flowchart/Flowchart.types';
import { datatypeTagsMatch } from '@/utils/Datatype.helpers';
import { IAppConfig } from '@/models/App.model';
import { ETaskStatus, ITaskConfig, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import * as dagre from '@dagrejs/dagre';
import hash from 'object-hash';
import { Edge, Node } from 'reactflow';
import { IInstanceAndTasks } from '../hooks/useGetInstancesAndTasksFromGroupId';
import {
    constructDatatypeNode,
    constructPipelineAppNode,
    constructInputEdgeNode,
    constructOutputEdgeNode,
    constructAppNode,
} from '@/components/Flowchart/Flowchart.utils';

// this combination of inputs ensures uniqueness across all app rules. Multiple tasks may have this same identifier
export function createAppRuleIdentifier(appId: string | undefined, appConfigs: IAppConfig | ITaskConfig | undefined) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newconfig: any = { ...appConfigs };
    for (const key in newconfig) {
        if (newconfig[key] === '') delete newconfig[key];
        if (typeof newconfig[key] === 'string' && newconfig[key].startsWith('..')) delete newconfig[key];
    }
    if (newconfig._inputs) {
        newconfig._inputs = newconfig._inputs.map((input: ITaskInput) => {
            return {
                datatypeId: input.datatype,
                datatypeTags: input.datatype_tags || [],
            };
        });
    }

    return hash(
        {
            appId,
            appConfigs: newconfig,
        },
        {
            unorderedArrays: true,
            excludeKeys: (key) => ['_tid', '_outputs', '_rule', '_app', 'input'].includes(key),
        }
    );
}

export function constructPipelineNodes(
    dagreGraph: dagre.graphlib.Graph,
    rules: (IProjectPipelineRule & { appRuleIdentifier: string })[]
) {
    const nodes: Node<INodeDatatypeData | INodeAppData>[] = [];
    const nodesSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];
    const edgesSet = new Set<string>();

    // start by generating datatype nodes
    rules
        .filter((r) => !r.removed && r.active)
        .forEach(({ app, input_selection = {}, extra_datatype_tags = {}, archive = {} }) => {
            if (!app || typeof app === 'string') throw new Error('app is undefined');
            const { outputs, inputs } = app;
            outputs.forEach((output) => {
                if (!archive[output.id || ''].do) return;
                const datatypeNode = constructDatatypeNode(
                    {
                        id: output.id,
                        datatype: output.datatype as string,
                        datatype_tags: output.datatype_tags_pass
                            ? [...extra_datatype_tags[output.datatype_tags_pass], ...(output.datatype_tags || [])]
                            : output.datatype_tags || [],
                        datatypeTagsPass: output.datatype_tags_pass ?? undefined,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);
            });

            inputs.forEach((input) => {
                if (!input.id) return;
                if (input_selection[input.id] === 'ignore') return;
                // if (
                //     nodes.find(
                //         (n) =>
                //             (n.data as INodeDatatypeData).datatypeId === (input.datatype as string) &&
                //             datatypeTagsMatch(input.datatype_tags || [], (n.data as INodeDatatypeData).datatypeTags)
                //     )
                // )
                //     return false;
                const datatypeNode = constructDatatypeNode(
                    {
                        id: input.id,
                        datatype: input.datatype as string,
                        datatype_tags: extra_datatype_tags[input.id] || input.datatype_tags,
                        datatypeTagsPass: undefined,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);
            });
        });

    // generate app nodes and connect to all valid datatype nodes
    rules
        .filter((r) => !r.removed)
        .forEach(({ input_selection = {}, extra_datatype_tags = {}, app, _id: ruleId, config, active }) => {
            if (!app || typeof app === 'string') throw new Error('app is undefined');
            const { _id: appId, inputs, outputs } = app;
            const appNode = constructPipelineAppNode(
                ruleId as string,
                appId,
                {
                    ...config,
                    _inputs: inputs.map((input) => {
                        const extraDatatypeTags = (extra_datatype_tags[input.id || ''] ?? []) as string[];
                        return {
                            datatype: input.datatype as string,
                            datatype_tags: [...(input.datatype_tags || []), ...extraDatatypeTags],
                        };
                    }),
                } as ITaskConfig,
                nodesSet
            );
            if (!appNode) return;
            nodesSet.add(appNode.id);
            nodes.push(appNode);
            dagreGraph.setNode(appNode.id, {
                ...appNode,
            } as dagre.Label);

            if (!active) return;

            inputs.forEach((input) => {
                if (!input.id) return;
                if (input_selection[input.id] === 'ignore') return;

                nodes.forEach((node) => {
                    if (node.data.nodeType !== ENodeType.DATATYPE) return;
                    const typedNode = node.data as INodeDatatypeData;
                    const ruleInputDatatypeTags = extra_datatype_tags[input.id || ''] || input.datatype_tags || [];

                    if (
                        typedNode.datatypeId === input.datatype &&
                        datatypeTagsMatch(ruleInputDatatypeTags, typedNode.datatypeTags, false) &&
                        !outputs.find((output) => {
                            return (
                                output.datatype === typedNode.datatypeId &&
                                datatypeTagsMatch(output.datatype_tags || [], typedNode.datatypeTags, false)
                            );
                        })
                    ) {
                        const edgeNode = constructInputEdgeNode(
                            appNode.id,
                            typedNode.datatypeId,
                            typedNode.datatypeTags,
                            edgesSet
                        );
                        if (!edgeNode) return;
                        edges.push(edgeNode);
                        edgesSet.add(edgeNode.id);
                        dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
                    }
                });
            });

            outputs.forEach((output) => {
                const edgeNode = constructOutputEdgeNode(
                    appNode.id,
                    output.datatype as string,
                    output.datatype_tags_pass
                        ? [...extra_datatype_tags[output.datatype_tags_pass], ...(output.datatype_tags || [])]
                        : output.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
        });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}

export function constructPlaygroundNodes(
    dagreGraph: dagre.graphlib.Graph,
    uniqueAppNodes: {
        appId: string;
        taskConfig: ITaskConfig;
        taskInputs: ITaskInput[];
        taskOutputs: ITaskOutput[];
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
                    datatypeTagsPass: undefined,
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
                    datatypeTagsPass: undefined,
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

    uniqueAppNodes.forEach(({ appId, taskConfig }) => {
        const appNode = constructAppNode(undefined, appId, taskConfig, nodesSet);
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

        tasksForThisAppNode.forEach((task) => {
            (task.config?._inputs || []).forEach((input) => {
                const edgeNode = constructInputEdgeNode(
                    appNode.id,
                    input.datatype as string,
                    input.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });

            (task.config?._outputs || []).forEach((output) => {
                const edgeNode = constructOutputEdgeNode(
                    appNode.id,
                    output.datatype as string,
                    output.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
        });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}
