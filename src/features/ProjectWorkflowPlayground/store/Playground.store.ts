import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@models/Instance.model';
import { useMemo } from 'react';
import { create } from 'zustand';
import { getDatasetsForInstanceTasks, getDatasetsForInstanceTasksInput } from './Playground.store.helpers';

export interface IPlaygroundStore {
    instanceTasksObj: { instance: IInstance; tasks: ITask[] };
    projectDatasets: IDataset[];
}
``;
export interface IPlaygroundStoreActions {
    setInstanceTasksObj: (taskInstanceObj: { instance: IInstance; tasks: ITask[] }) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
}

export const usePlaygroundStore = create<IPlaygroundStore & IPlaygroundStoreActions>()((set) => {
    return {
        instanceTasksObj: {
            instance: {} as IInstance,
            tasks: [],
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
export const useGetPlaygroundDatasetsWithTask = () => {
    return usePlaygroundStore((state) => {
        const datasets = state.projectDatasets;
        const instanceTask = state.instanceTasksObj;

        return getDatasetsForInstanceTasks(instanceTask, datasets);
    });
};

export const useGetPlaygroundDatasetsWithTaskForInput = (input: IApp['inputs'][0]) => {
    const playgroundDatasets = useGetPlaygroundDatasetsWithTask();

    const datasetsForInput = useMemo(() => {
        return getDatasetsForInstanceTasksInput(input, playgroundDatasets);
    }, [input, playgroundDatasets]);
    return datasetsForInput;
};
