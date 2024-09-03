import { IApp } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import * as dagre from '@dagrejs/dagre';
import { IInstance, ITask } from '@models/Instance.model';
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
import { constructAppNodesFromPipeline, getLayoutedElements } from '../components/Flowchart.helpers';
import { IInstanceAndTasks } from '../hooks/useGetInstanceAndTasksFromId';
import { DATATYPE_NODE_WIDTH } from '../ProjectWorkflow.types';
import { getCompatibleTaskDataForInput, getTaskDataFromInstanceTaskObj } from './Playground.store.helpers';

export interface IPlaygroundStore {
    instanceTasksObj: IInstanceAndTasks;
    projectDatasets: IDataset[];
    flowchartNodes: Node[];
    flowchartEdges: Edge[];
}

export interface IPlaygroundStoreActions {
    setInstanceTasksObj: (instanceTasksObj: IInstanceAndTasks) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
    setFlowchartNodes: (nodes: Node[]) => void;
    setFlowchartEdges: (edges: Edge[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    removeTaskByTaskId: (task: ITask) => void;
    addOrUpdateTaskByTaskId: (task: ITask) => void;
    initFlowchartNodesAndEdges: () => void;
}

export const usePlaygroundStore = create<IPlaygroundStore & IPlaygroundStoreActions>()((set) => {
    return {
        instanceTasksObj: {
            instance: {} as IInstance,
            tasks: [] as ITask[],
        },
        projectDatasets: [],
        flowchartNodes: [],
        flowchartEdges: [],
        setInstanceTasksObj: (taskInstanceObj) => {
            set((state) => ({
                ...state,
                instanceTasksObj: taskInstanceObj,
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
        addOrUpdateTaskByTaskId: (task: ITask) => {
            set((state) => {
                const update = [...state.instanceTasksObj.tasks];
                const foundIndex = update.findIndex((t) => t._id === task._id);
                if (foundIndex < 0) {
                    update.push(task);
                } else {
                    delete task.config;
                    update[foundIndex] = {
                        ...update[foundIndex],
                        ...task,
                    };
                }
                return {
                    ...state,
                    instanceTasksObj: {
                        ...state.instanceTasksObj,
                        tasks: update,
                    },
                };
            });
        },
        removeTaskByTaskId: (taskToRemove: ITask) => {
            set((state) => {
                const newTasks = state.instanceTasksObj.tasks.filter((t) => {
                    return t._id !== taskToRemove._id;
                });
                return {
                    ...state,
                    instanceTasksObj: {
                        ...state.instanceTasksObj,
                        tasks: newTasks,
                    },
                };
            });
        },
        initFlowchartNodesAndEdges: () => {
            const dagreGraph = new dagre.graphlib.Graph({ compound: true });
            set((state) => {
                console.log(state.instanceTasksObj);
                dagreGraph.setDefaultEdgeLabel(() => ({}));
                dagreGraph.setGraph({
                    rankdir: 'LR',
                    ranksep: DATATYPE_NODE_WIDTH * 3,
                    nodesep: 100,
                    align: 'DR',
                });
                const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, state.instanceTasksObj, 'default');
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

export const useInitFlowchartNodesAndEdges = () => usePlaygroundStore((state) => state.initFlowchartNodesAndEdges);
export const useAddOrUpdateTaskByTaskId = () => usePlaygroundStore((state) => state.addOrUpdateTaskByTaskId);
export const useRemoveTaskByTaskId = () => usePlaygroundStore((state) => state.removeTaskByTaskId);
export const useOnEdgesChange = () => usePlaygroundStore((state) => state.onEdgesChange);
export const useOnNodesChange = () => usePlaygroundStore((state) => state.onNodesChange);
export const useSetFlowchartNodes = () => usePlaygroundStore((state) => state.setFlowchartNodes);
export const useSetFlowchartEdges = () => usePlaygroundStore((state) => state.setFlowchartEdges);
export const useSetInstanceTasksObj = () => usePlaygroundStore((state) => state.setInstanceTasksObj);
export const useSetProjectDatasets = () => usePlaygroundStore((state) => state.setProjectDatasets);
export const useGetPlaygroundTaskData = () => {
    return usePlaygroundStore((state) => {
        const datasets = state.projectDatasets;
        const instanceTask = state.instanceTasksObj;

        return getTaskDataFromInstanceTaskObj(instanceTask, datasets);
    });
};

export const useGetCompatibleTaskDataForInput = (input: IApp['inputs'][0]) => {
    const playgroundData = useGetPlaygroundTaskData();
    const taskDataForInput = useMemo(() => {
        return getCompatibleTaskDataForInput(input, playgroundData);
    }, [input, playgroundData]);
    return taskDataForInput;
};

export const useGetInstanceTasksObj = () => usePlaygroundStore((state) => state.instanceTasksObj);
export const useGetProjectDatasets = () => usePlaygroundStore((state) => state.projectDatasets);
export const useGetFlowchartNodes = () => usePlaygroundStore((state) => state.flowchartNodes);
export const useGetFlowchartEdges = () => usePlaygroundStore((state) => state.flowchartEdges);
export const useGetStoreTaskById = (taskId: string) =>
    usePlaygroundStore((state) => state.instanceTasksObj.tasks.find((t) => t._id === taskId));
export const useGetStoreTaskOutputById = (taskId: string, outputId: string) =>
    usePlaygroundStore((state) => {
        const task = state.instanceTasksObj.tasks.find((t) => t._id === taskId);
        if (!task) return;
        const x = (task.config?._outputs || []).find((o) => o.id === outputId);
        return x;
    });
