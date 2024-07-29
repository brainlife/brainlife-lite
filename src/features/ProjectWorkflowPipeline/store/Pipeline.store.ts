import { IInstance, ITask } from '@/models/Analysis.model';
import { IApp, IDataType } from '@models/App.model';
import { Edge, Node } from 'reactflow';
import { create } from 'zustand';

export interface IPipelineStore {
    nodes: Node<IApp | IDataType>[];
    edges: Edge[];
    taskInstanceObjs: { instance: IInstance; tasks: ITask[] }[];
}

export interface IPipelineStoreActions {
    setNodes: (nodes: Node<any>[]) => void;
    setEdges: (edges: Edge[]) => void;
    setTaskInstanceObjs: (taskInstanceObjs: { instance: IInstance; tasks: ITask[] }[]) => void;
}

export const usePipelineStore = create<IPipelineStore & IPipelineStoreActions>()((set) => {
    return {
        nodes: [],
        edges: [],
        taskInstanceObjs: [],

        setEdges: (edges) => {
            set((state) => ({
                ...state,
                edges,
            }));
        },
        setNodes: (nodes) => {
            set((state) => ({
                ...state,
                nodes,
            }));
        },
        setTaskInstanceObjs: (taskInstanceObjs) => {
            set((state) => ({
                ...state,
                taskInstanceObjs,
            }));
        },
    };
});

export const useGetNodes = () => usePipelineStore((state) => state.nodes);
export const useGetEdges = () => usePipelineStore((state) => state.edges);
export const useSetEdges = () => usePipelineStore((state) => state.setEdges);
export const useSetNodes = () => usePipelineStore((state) => state.setNodes);
export const useSetTaskInstanceObjs = () => usePipelineStore((state) => state.setTaskInstanceObjs);
