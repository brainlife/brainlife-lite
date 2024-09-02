import { IApp } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@models/Instance.model';
import { useMemo } from 'react';
import { create } from 'zustand';
import { IInstanceAndTasks } from '../hooks/useGetInstanceAndTasksFromId';
import { getCompatibleTaskDataForInput, getTaskDataFromInstanceTaskObj } from './Playground.store.helpers';

export interface IPlaygroundStore {
    instanceTasksObj: IInstanceAndTasks;
    projectDatasets: IDataset[];
}
``;
export interface IPlaygroundStoreActions {
    setInstanceTasksObj: (instanceTasksObj: IInstanceAndTasks) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
}

export const usePlaygroundStore = create<IPlaygroundStore & IPlaygroundStoreActions>()((set) => {
    return {
        instanceTasksObj: {
            instance: {} as IInstance,
            tasks: [] as ITask[],
        },
        projectDatasets: [],
        setInstanceTasksObj: (taskInstanceObj) => {
            set((state) => ({
                ...state,
                instanceTasksObj: taskInstanceObj,
            }));
        },
        setProjectDatasets: (datasets) => {
            set((state) => ({
                ...state,
                projectDatasets: datasets,
            }));
        },
    };
});

export const useSetInstanceTasksObj = () => usePlaygroundStore((state) => state.setInstanceTasksObj);
export const useSetProjectDatasets = () => usePlaygroundStore((state) => state.setProjectDatasets);
export const useGetInstanceTasksObj = () => usePlaygroundStore((state) => state.instanceTasksObj);
export const useGetProjectDatasets = () => usePlaygroundStore((state) => state.projectDatasets);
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
