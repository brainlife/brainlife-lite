import { IInstance, ITask } from '@models/Instance.model';
import { create } from 'zustand';

export interface IPipelineStore {
    taskInstanceObjs: { instance: IInstance; tasks: ITask[] }[];
}
``;
export interface IPipelineStoreActions {
    setTaskInstanceObjs: (taskInstanceObjs: { instance: IInstance; tasks: ITask[] }[]) => void;
}

export const usePipelineStore = create<IPipelineStore & IPipelineStoreActions>()((set) => {
    return {
        taskInstanceObjs: [],
        setTaskInstanceObjs: (taskInstanceObjs) => {
            set((state) => ({
                ...state,
                taskInstanceObjs,
            }));
        },
    };
});

export const useSetTaskInstanceObjs = () => usePipelineStore((state) => state.setTaskInstanceObjs);
