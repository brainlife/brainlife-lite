import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ITask, ITaskConfig } from '@/models/Instance.model';
import { IProjectPipelinePlayground, IRule } from '@/models/Pipeline.model';
import * as dagre from '@dagrejs/dagre';
import {
    applyEdgeChanges,
    applyNodeChanges,
    Edge,
    EdgeChange,
    Node,
    NodeChange,
    OnEdgesChange,
    OnNodesChange,
    SetCenter,
} from 'reactflow';
import { create } from 'zustand';
import { INodeData, IEdgeData, IFlowchartTask, DATATYPE_NODE_WIDTH } from '../Flowchart.types';
import { getWidth, getHeight, getLayoutedElements } from '../Flowchart.utils';
import { constructPipelineNodes } from '../FlowchartPipeline.utils';
import {
    constructPlaygroundNodes,
    createAppRuleIdentifier,
    createPlaygroundAppNodes,
} from '../FlowchartPlayground.utils';

export interface IFlowchartStore {
    instancesTasksObj: IInstanceAndTasks[];
    rules: (IRule & { appRuleIdentifier: string })[];
    projectDatasets: IDataset[];
    flowchartNodes: Node<INodeData>[];
    flowchartEdges: Edge<IEdgeData>[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dagreGraph: dagre.graphlib.Graph<any> | undefined;
    datatypes: Map<string, IDataType>;
    meta: {
        setCenter: SetCenter | undefined;
    };
    playground: IProjectPipelinePlayground | undefined;
}

export interface IFlowchartStoreActions {
    setInstancesTasksObj: (instancesTasksObj: IInstanceAndTasks[]) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
    setFlowchartNodes: (nodes: Node<INodeData>[]) => void;
    setFlowchartEdges: (edges: Edge<IEdgeData>[]) => void;
    setDatatypes: (datatypes: IDataType[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    setRules: (rule: IRule[]) => void;
    addOrUpdateStoreRule: (rule: IRule) => void;
    // removeNode: (task: ITask) => void;
    removeStoreTaskByTaskId: (taskId: string) => void;
    addOrUpdateStoreTask: (task: IFlowchartTask | ITask) => void;
    // initFlowchartNodesAndEdges: () => void;
    createGraphFromState: () => void;
    clearStore: () => void;
    setMeta: (setCenter: SetCenter) => void;
    focusNode: (nodeId: string) => void;
    setPlayground: (playground: IProjectPipelinePlayground) => void;
}

export const useFlowchartStore = create<IFlowchartStore & IFlowchartStoreActions>()((set, get) => {
    return {
        dagreGraph: undefined,
        instancesTasksObj: [],
        rules: [],
        projectDatasets: [],
        flowchartNodes: [],
        flowchartEdges: [],
        datatypes: new Map<string, IDataType>(),
        meta: {
            setCenter: undefined,
            fitView: undefined,
        },
        playground: undefined,
        clearStore: () => {
            set({
                dagreGraph: undefined,
                instancesTasksObj: [],
                rules: [],
                projectDatasets: [],
                flowchartNodes: [],
                flowchartEdges: [],
                datatypes: new Map<string, IDataType>(),
                playground: undefined,
            });
        },
        setPlayground(playground) {
            set((state) => ({
                ...state,
                playground,
            }));
        },
        setMeta: (setCenter: SetCenter) => {
            set((state) => ({
                ...state,
                meta: {
                    ...state.meta,
                    setCenter: setCenter,
                },
            }));
        },
        setInstancesTasksObj: (instancesTasksObj) => {
            set((state) => ({
                ...state,
                instancesTasksObj: instancesTasksObj,
            }));
        },
        setFlowchartNodes: (nodes) => {
            set((state) => ({
                ...state,
                flowchartNodes: nodes,
            }));
        },
        setFlowchartEdges: (edges) => {
            set((state) => ({
                ...state,
                flowchartEdges: edges,
            }));
        },
        onNodesChange: (changes: NodeChange[]) => {
            set((state) => ({
                ...state,
                flowchartNodes: applyNodeChanges(changes, state.flowchartNodes),
            }));
        },
        onEdgesChange: (changes: EdgeChange[]) => {
            set((state) => ({
                ...state,
                flowchartEdges: applyEdgeChanges(changes, state.flowchartEdges),
            }));
        },
        focusNode: (nodeId: string) => {
            const setCenter = get().meta.setCenter;
            const nodes = get().flowchartNodes;
            const node = nodes.find((n) => n.id === nodeId);
            if (!node) return;

            const x = node.position.x + getWidth(node.data.nodeType) / 2;
            const y = node.position.y + getHeight(node.data.nodeType) / 2;

            if (setCenter) setCenter(x, y, { zoom: 1, duration: 1000 });
        },
        setProjectDatasets: (datasets) => {
            set((state) => ({
                ...state,
                projectDatasets: datasets,
            }));
        },
        setRules: (rules) => {
            set((state) => ({
                ...state,
                rules: rules.map((r) => {
                    const { app, extra_datatype_tags = {}, config = {} } = r;
                    const ruleApp = app as IApp;
                    const newConfig: ITaskConfig = {
                        ...config,
                        _inputs: ruleApp.inputs.map((input) => {
                            const extraDatatypeTags = (extra_datatype_tags[input.id || ''] ?? []) as string[];
                            return {
                                datatype: input.datatype as string,
                                datatype_tags: [...(input.datatype_tags || []), ...extraDatatypeTags],
                            };
                        }),
                    };

                    return {
                        ...r,
                        appRuleIdentifier: createAppRuleIdentifier(ruleApp._id as string, newConfig),
                    };
                }),
            }));
        },
        addOrUpdateStoreRule: (rule) => {
            set((state) => {
                const newRules = [...state.rules];
                const ruleIndex = newRules.findIndex((r) => r._id === rule._id);
                if (ruleIndex < 0) {
                    newRules.push({
                        ...rule,
                        appRuleIdentifier: createAppRuleIdentifier((rule.app as IApp)._id, rule.config),
                    });
                } else {
                    newRules[ruleIndex] = {
                        ...newRules[ruleIndex],
                        ...rule,
                    };
                }
                return {
                    ...state,
                    rules: newRules,
                };
            });
        },
        setDatatypes: (datatypes) => {
            const map = get().datatypes;
            for (const datatype of datatypes) {
                if (!datatype._id) return;
                map.set(datatype._id, datatype);
            }

            set((state) => ({
                ...state,
                datatypes: map,
            }));
        },
        addOrUpdateStoreTask: (task) => {
            set((state) => {
                const newInstancesTasks = [...state.instancesTasksObj];
                const instanceToUpdateIndex = newInstancesTasks.findIndex((i) => i.instance._id === task.instance_id);
                if (instanceToUpdateIndex < 0) return state;

                const tasksUpdate = [...state.instancesTasksObj[instanceToUpdateIndex].tasks];
                const foundIndex = tasksUpdate.findIndex((t) => t._id === task?._id);
                if (foundIndex < 0) {
                    tasksUpdate.push({
                        ...task,
                        appRuleIdentifier: createAppRuleIdentifier(task.config?._app as string, task.config),
                    });
                } else {
                    const taskCopy = { ...task };
                    delete taskCopy.config;
                    tasksUpdate[foundIndex] = {
                        ...tasksUpdate[foundIndex],
                        ...taskCopy,
                    };
                }
                const instanceUpdate = { ...state.instancesTasksObj[instanceToUpdateIndex], tasks: tasksUpdate };
                newInstancesTasks[instanceToUpdateIndex] = instanceUpdate;
                return {
                    ...state,
                    instancesTasksObj: newInstancesTasks,
                };
            });
        },
        removeStoreTaskByTaskId: (taskId) => {
            set((state) => {
                const newInstancesTasks = [...state.instancesTasksObj];
                const instanceIndex = newInstancesTasks.findIndex((instanceTasks) =>
                    instanceTasks.tasks.some((t) => t._id === taskId)
                );
                if (instanceIndex < 0) return state;

                newInstancesTasks[instanceIndex] = {
                    ...newInstancesTasks[instanceIndex],
                    tasks: [...newInstancesTasks[instanceIndex].tasks.filter((t) => t._id !== taskId)],
                };

                return {
                    ...state,
                    instancesTasksObj: newInstancesTasks,
                };
            });
        },
        relayoutGraph: () => {
            const dagreGraph = get().dagreGraph;
            if (!dagreGraph) return;

            dagre.layout(dagreGraph);
        },
        createGraphFromState: () => {
            set((state) => {
                const dagreGraph = new dagre.graphlib.Graph();
                dagreGraph.setDefaultEdgeLabel(() => ({}));
                dagreGraph.setGraph({
                    rankdir: 'LR',
                    ranksep: DATATYPE_NODE_WIDTH * 4, // spaces out nodes on the horizontal axis
                    nodesep: 200, // spaces out nodes on the vertical axis
                    align: 'DR',
                });

                let nodes: Node[] = [];
                let edges: Edge<IEdgeData>[] = [];
                if (state.playground) {
                    // With the playground, we want to create the nodes based on the TASKS, not the apps.
                    // This is because the user runs individual tasks, so we already know what data is selected.
                    // Later, we will use the selected datatypes to infer what the user wants the pipeline to look like
                    const playgroundTaskAppNodes = createPlaygroundAppNodes(state.instancesTasksObj);
                    const { nodes: playgroundNodes, edges: playgroundEdges } = constructPlaygroundNodes(
                        dagreGraph,
                        playgroundTaskAppNodes,
                        state.instancesTasksObj
                    );
                    nodes = playgroundNodes;
                    edges = playgroundEdges;
                } else {
                    // With the pipeline, we want to build the nodes based on the APPS, as we do not know
                    // ahead of time what tasks exist or what data is being selected.
                    // We also may need to deal with the ambiguous case of multiple valid datatype candidates for a rule
                    const { nodes: pipelineNodes, edges: pipelineEdges } = constructPipelineNodes(
                        dagreGraph,
                        state.rules
                    );
                    nodes = pipelineNodes;
                    edges = pipelineEdges;
                }

                const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges, 'LR');
                return {
                    ...state,
                    flowchartEdges: layoutedEdges,
                    flowchartNodes: layoutedNodes,
                };
            });
        },
    };
});
