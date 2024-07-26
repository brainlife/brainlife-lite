import { IApp, IDataType } from '@models/App.model';
import { Edge, Node } from 'reactflow';
import { create } from 'zustand';

export interface IPipelineStore {
    nodes: Node<IApp | IDataType>[];
    edges: Edge[];
}

export interface IPipelineStoreActions {
    setNodes: (nodes: Node<IApp | IDataType>[]) => void;
    setEdges: (edges: Edge[]) => void;
}

export const usePipelineStore = create<IPipelineStore & IPipelineStoreActions>()((set) => {
    return {
        nodes: [],
        edges: [],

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
    };
});

export const useGetNodes = () => usePipelineStore((state) => state.nodes);
export const useGetEdges = () => usePipelineStore((state) => state.edges);
export const useSetEdges = () => usePipelineStore((state) => state.setEdges);
export const useSetNodes = () => usePipelineStore((state) => state.setNodes);
