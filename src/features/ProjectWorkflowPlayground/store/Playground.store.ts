import { getHeight, getWidth } from '@/components/Flowchart/Flowchart.helpers';
import { DATATYPE_NODE_WIDTH, IFlowchartTask, INodeData } from '@/components/Flowchart/Flowchart.types';
import {
    constructPipelineNodes,
    constructPlaygroundNodes,
    createAppRuleIdentifier,
    createDatatypeIdentifier,
} from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { IProjectPipelinePlayground, IProjectPipelineRule } from '@/models/Pipeline.model';
import * as dagre from '@dagrejs/dagre';
import { useMemo } from 'react';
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
import { getLayoutedElements } from '../components/Flowchart.helpers';
import {
    createPlaygroundAppNodes,
    getCompatibleTaskDataForAppInput,
    getTaskDataForTaskInput,
    getTaskDataForTaskOutput,
    getTaskDataFromInstanceTaskObj,
    isSecondaryTask,
} from './Playground.store.helpers';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';

export interface IPlaygroundStore {
    instancesTasksObj: IInstanceAndTasks[];
    rules: (IProjectPipelineRule & { appRuleIdentifier: string })[];
    projectDatasets: (IDataset & { datatypeIdentifier: string })[];
    flowchartNodes: Node<INodeData>[];
    flowchartEdges: Edge[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dagreGraph: dagre.graphlib.Graph<any> | undefined;
    datatypes: Map<string, IDataType>;
    meta: {
        setCenter: SetCenter | undefined;
    };
    playground: IProjectPipelinePlayground | undefined;
}

export interface IPlaygroundStoreActions {
    setInstancesTasksObj: (instancesTasksObj: IInstanceAndTasks[]) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
    setFlowchartNodes: (nodes: Node[]) => void;
    setFlowchartEdges: (edges: Edge[]) => void;
    setDatatypes: (datatypes: IDataType[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    setRules: (rule: IProjectPipelineRule[]) => void;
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

export const usePlaygroundStore = create<IPlaygroundStore & IPlaygroundStoreActions>()((set, get) => {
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
                projectDatasets: datasets.map((d) => ({
                    ...d,
                    datatypeIdentifier: createDatatypeIdentifier(d.datatype?._id as string, d.datatype_tags || []),
                })),
            }));
        },
        setRules: (rules) => {
            set((state) => ({
                ...state,
                rules: rules.map((r) => {
                    const ruleApp = r.app as IApp;
                    return {
                        ...r,
                        appRuleIdentifier: createAppRuleIdentifier(ruleApp._id, r.config as IAppConfig),
                    };
                }),
            }));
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
                        appRuleIdentifier: createAppRuleIdentifier(
                            task.config?._app as string,
                            task.config as IAppConfig
                        ),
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
                let edges: Edge[] = [];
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
                    // We also may need to deal with the ambiguous case of multiple valid datatype candidates for arule
                    const { nodes: pipelineNodes, edges: pipelineEdges } = constructPipelineNodes(
                        dagreGraph,
                        state.rules
                    );
                    nodes = pipelineNodes;
                    edges = pipelineEdges;
                }

                const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges);
                return {
                    ...state,
                    flowchartEdges: layoutedEdges,
                    flowchartNodes: layoutedNodes,
                };
            });
        },
    };
});

export const useFocusNode = () => usePlaygroundStore((state) => state.focusNode);
export const useSetMeta = () => usePlaygroundStore((state) => state.setMeta);
export const useGetStoreDatatype = (datatypeId: string) => {
    const datatypeMap = usePlaygroundStore((state) => state.datatypes);
    return useMemo(() => {
        return datatypeMap.get(datatypeId);
    }, [datatypeMap, datatypeId]);
};
export const useClearStore = () => usePlaygroundStore((state) => state.clearStore);
export const useAddOrUpdateStoreTask = () => usePlaygroundStore((state) => state.addOrUpdateStoreTask);
export const useSetDatatypes = () => usePlaygroundStore((state) => state.setDatatypes);

export const useGetProjectDatasetByDatasetId = (datasetId: string | undefined) => {
    const datasets = usePlaygroundStore((state) => state.projectDatasets);
    return useMemo(() => {
        if (!datasetId) return undefined;
        return datasets.find((d) => d._id === datasetId);
    }, [datasetId, datasets]);
};
export const useGetRuleByIdentifier = (appRuleIdentifier: string) =>
    usePlaygroundStore((state) => {
        return state.rules.find((rule) => rule.appRuleIdentifier === appRuleIdentifier);
    });
export const useGetPrimaryTasksForAppIdentifier = (appIdentifier: string) => {
    const instanceTasksObj = usePlaygroundStore((state) => state.instancesTasksObj);
    return useMemo(() => {
        const matchingTasks: IFlowchartTask[] = [];
        instanceTasksObj.forEach(({ tasks }) => {
            tasks.forEach((task) => {
                if (task.status === ETaskStatus.REMOVED || isSecondaryTask(task.service || '')) return;
                if (task.appRuleIdentifier === appIdentifier) matchingTasks.push(task);
            });
        });
        return matchingTasks;
    }, [appIdentifier, instanceTasksObj]);
};

export const useGetStoreTaskByTaskId = (taskId: string) => {
    const instanceTasksObj = usePlaygroundStore((state) => state.instancesTasksObj);
    const allTasks = useMemo(() => {
        return instanceTasksObj.reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[]);
    }, [instanceTasksObj]);

    return useMemo(() => {
        if (!taskId) return undefined;
        return allTasks.find((t) => t._id === taskId);
    }, [allTasks, taskId]);
};

export const useGetStoreTasksByTaskIds = (taskIds: string[]) => {
    const instanceTasksObj = usePlaygroundStore((state) => state.instancesTasksObj);
    const allTasks = useMemo(() => {
        return instanceTasksObj.reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[]);
    }, [instanceTasksObj]);

    return useMemo(() => {
        return taskIds.map((taskId) => {
            return allTasks.find((t) => t._id === taskId);
        });
    }, [allTasks, taskIds]);
};

export const useStoreTaskIdsMap = () => {
    const instancesTasks = usePlaygroundStore((state) => state.instancesTasksObj);
    return useMemo(() => {
        const map = new Map<string, IFlowchartTask>();
        instancesTasks.forEach(({ tasks }) => {
            tasks.forEach((task) => {
                if (task._id) map.set(task._id, task);
            });
        });
        return map;
    }, [instancesTasks]);
};
export const useSetPlayground = () => usePlaygroundStore((state) => state.setPlayground);
export const useCreateGraphFromState = () => usePlaygroundStore((state) => state.createGraphFromState);
export const useSetRules = () => usePlaygroundStore((state) => state.setRules);
export const useRemoveStoreTaskByTaskId = () => usePlaygroundStore((state) => state.removeStoreTaskByTaskId);
export const useOnEdgesChange = () => usePlaygroundStore((state) => state.onEdgesChange);
export const useOnNodesChange = () => usePlaygroundStore((state) => state.onNodesChange);
export const useSetFlowchartNodes = () => usePlaygroundStore((state) => state.setFlowchartNodes);
export const useSetFlowchartEdges = () => usePlaygroundStore((state) => state.setFlowchartEdges);
export const useSetInstancesTasksObj = () => usePlaygroundStore((state) => state.setInstancesTasksObj);
export const useSetProjectDatasets = () => usePlaygroundStore((state) => state.setProjectDatasets);
export const useGetTaskData = () => {
    const datasets = usePlaygroundStore((state) => state.projectDatasets);
    const instanceTask = usePlaygroundStore((state) => state.instancesTasksObj);
    const datatypes = usePlaygroundStore((state) => state.datatypes);

    return useMemo(() => {
        return getTaskDataFromInstanceTaskObj(instanceTask, datasets, datatypes);
    }, [datasets, instanceTask, datatypes]);
};
export const useGetTaskDataForTaskInput = (taskInput: ITaskInput) => {
    const taskData = useGetTaskData();
    return useMemo(() => {
        return getTaskDataForTaskInput(taskInput, taskData);
    }, [taskData, taskInput]);
};

export const useGetTaskDataForTaskOutput = (taskId: string, taskOutput: ITaskOutput) => {
    const taskData = useGetTaskData();
    return useMemo(() => {
        return getTaskDataForTaskOutput(taskId, taskOutput, taskData);
    }, [taskData, taskOutput, taskId]);
};

export const useGetCompatibleDataForTaskInput = (input: IApp['inputs'][0]) => {
    const playgroundData = useGetTaskData();
    const taskDataForInput = useMemo(() => {
        return getCompatibleTaskDataForAppInput(input, playgroundData);
    }, [input, playgroundData]);
    return taskDataForInput;
};

export const useGetPlayground = () => usePlaygroundStore((state) => state.playground);
export const useGetInstancesTasksObj = () => usePlaygroundStore((state) => state.instancesTasksObj);
export const useGetProjectDatasets = () => usePlaygroundStore((state) => state.projectDatasets);
export const useGetFlowchartNodes = () => usePlaygroundStore((state) => state.flowchartNodes);
export const useGetFlowchartEdges = () => usePlaygroundStore((state) => state.flowchartEdges);

export const useGetTaskDataByDataTypeIdentifier = (
    datatypeId: string,
    datatypeTags: string[],
    datatypeIdentifier: string,
    datatypeTagsPass?: string
) => {
    const taskData = useGetTaskData();
    return useMemo(() => {
        if (datatypeTagsPass) {
            return taskData.filter(
                (t) => t.datatype?._id === datatypeId && datatypeTagsMatch(datatypeTags, t.datatypeTags || [])
            );
        } else {
            return taskData.filter((t) => t.datatypeIdentifier === datatypeIdentifier);
        }
    }, [datatypeTagsPass, taskData, datatypeId, datatypeTags, datatypeIdentifier]);
};
export const useGetStoreDatasetsByDataType = (
    datatypeId: string,
    datatypeTags: string[],
    datatypeIdentifier: string,
    datatypeTagsPass?: string
) => {
    const datasets = usePlaygroundStore((state) => state.projectDatasets);

    return useMemo(() => {
        if (datatypeTagsPass) {
            // as this flag is true, we may receive any number of datatype tags. Therefore we do not know which tags to filter by and we just return all data
            return datasets.filter(
                (d) => d.datatype?._id === datatypeId && datatypeTagsMatch(datatypeTags, d.datatype_tags || [])
            );
        } else {
            return datasets.filter((d) => d.datatypeIdentifier === datatypeIdentifier);
        }
    }, [datasets, datatypeId, datatypeIdentifier, datatypeTags, datatypeTagsPass]);
};
