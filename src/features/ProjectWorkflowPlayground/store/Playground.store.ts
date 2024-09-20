import { DATATYPE_NODE_WIDTH, IFlowchartTask, INodeData } from '@/components/Flowchart/Flowchart.types';
import {
    constructNodesFromPipeline,
    createAppRuleIdentifier,
} from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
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
} from 'reactflow';
import { create } from 'zustand';
import { getLayoutedElements } from '../components/Flowchart.helpers';
import {
    createGraphAppOrRuleNodes,
    getCompatibleTaskDataForAppInput,
    getTaskDataForTaskInput,
    getTaskDataForTaskOutput,
    getTaskDataFromInstanceTaskObj,
} from './Playground.store.helpers';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';

export interface IPlaygroundStore {
    instancesTasksObj: IInstanceAndTasks[];
    rules: (IProjectPipelineRule & { appRuleIdentifier: string })[];
    projectDatasets: IDataset[];
    flowchartNodes: Node<INodeData>[];
    flowchartEdges: Edge[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dagreGraph: dagre.graphlib.Graph<any> | undefined;
    datatypes: Map<string, IDataType>;
}

export interface IPlaygroundStoreActions {
    setInstanceTasksObj: (instanceTasksObj: IInstanceAndTasks[]) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
    setFlowchartNodes: (nodes: Node[]) => void;
    setFlowchartEdges: (edges: Edge[]) => void;
    setDatatypes: (datatypes: IDataType[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    setRules: (rule: IProjectPipelineRule[]) => void;
    // removeNode: (task: ITask) => void;
    addOrUpdateStoreTask: (task: IFlowchartTask | ITask) => void;
    // initFlowchartNodesAndEdges: () => void;
    createGraphFromState: () => void;
    clearStore: () => void;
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
        clearStore: () => {
            set({
                dagreGraph: undefined,
                instancesTasksObj: [],
                rules: [],
                projectDatasets: [],
                flowchartNodes: [],
                flowchartEdges: [],
                datatypes: new Map<string, IDataType>(),
            });
        },
        setInstanceTasksObj: (taskInstanceObj) => {
            set((state) => ({
                ...state,
                instancesTasksObj: taskInstanceObj,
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
        // removeNode: () => {
        //     set((state) => {
        //         const newTasks = state.instanceTasksObj.tasks.filter((t) => {
        //             return t._id !== taskToRemove._id;
        //         });
        //         return {
        //             ...state,
        //             instanceTasksObj: {
        //                 ...state.instanceTasksObj,
        //                 tasks: newTasks,
        //             },
        //         };
        //     });
        // },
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

                const uniqueAppNodes = createGraphAppOrRuleNodes(state.rules, state.instancesTasksObj);
                const { nodes, edges } = constructNodesFromPipeline(
                    dagreGraph,
                    uniqueAppNodes,
                    state.instancesTasksObj
                );
                console.log({ nodes, tasks: state.instancesTasksObj });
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
export const useGetTasksForAppIdentifier = (appIdentifier: string) => {
    const instanceTasksObj = usePlaygroundStore((state) => state.instancesTasksObj);
    return useMemo(() => {
        const matchingTasks: IFlowchartTask[] = [];
        instanceTasksObj.forEach(({ tasks }) => {
            for (const task of tasks) {
                if (task.status === ETaskStatus.REMOVED) continue;
                if (task.appRuleIdentifier === appIdentifier) matchingTasks.push(task);
            }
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
export const useCreateGraphFromState = () => usePlaygroundStore((state) => state.createGraphFromState);
export const useSetRules = () => usePlaygroundStore((state) => state.setRules);
// export const useAddOrUpdateTaskByTaskId = () => usePlaygroundStore((state) => state.addOrUpdateTaskByTaskId);
export const useRemoveTaskByTaskId = () => usePlaygroundStore((state) => state);
export const useOnEdgesChange = () => usePlaygroundStore((state) => state.onEdgesChange);
export const useOnNodesChange = () => usePlaygroundStore((state) => state.onNodesChange);
export const useSetFlowchartNodes = () => usePlaygroundStore((state) => state.setFlowchartNodes);
export const useSetFlowchartEdges = () => usePlaygroundStore((state) => state.setFlowchartEdges);
export const useSetInstanceTasksObj = () => usePlaygroundStore((state) => state.setInstanceTasksObj);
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

export const useGetInstancesTasksObj = () => usePlaygroundStore((state) => state.instancesTasksObj);
export const useGetProjectDatasets = () => usePlaygroundStore((state) => state.projectDatasets);
export const useGetFlowchartNodes = () => usePlaygroundStore((state) => state.flowchartNodes);
export const useGetFlowchartEdges = () => usePlaygroundStore((state) => state.flowchartEdges);

export const useGetTaskDataByDataTypeIdentifier = (datatypeIdentifier: string) => {
    const taskData = useGetTaskData();
    return useMemo(() => {
        return taskData.filter((t) => t.datatypeIdentifier === datatypeIdentifier);
    }, [taskData, datatypeIdentifier]);
};
