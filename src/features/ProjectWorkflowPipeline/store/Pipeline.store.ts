import { IInstance, ITask } from '@models/Instance.model';
import { create } from 'zustand';

export interface IPipelineStore {
    instanceTasksObj: { instance: IInstance; tasks: ITask[] };
}
``;
export interface IPipelineStoreActions {
    setInstanceTasksObj: (taskInstanceObj: { instance: IInstance; tasks: ITask[] }) => void;
}

export const usePipelineStore = create<IPipelineStore & IPipelineStoreActions>()((set) => {
    return {
        instanceTasksObj: {
            instance: {} as IInstance,
            tasks: [],
        },
        setInstanceTasksObj: (taskInstanceObj) => {
            set((state) => ({
                ...state,
                instanceTasksObj: taskInstanceObj,
            }));
        },
    };
});

export const useSetInstanceTasksObj = () => usePipelineStore((state) => state.setInstanceTasksObj);

export const useGetInstanceTasksObj = () => usePipelineStore((state) => state.instanceTasksObj);
