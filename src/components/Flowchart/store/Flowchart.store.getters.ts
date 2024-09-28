import { IApp } from '@/models/App.model';
import { ETaskStatus, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { useMemo } from 'react';
import { useFlowchartStore } from './Flowchart.store';
import { datatypesAreCompatible } from '@/utils/Datatype.helpers';
import { IFlowchartTask } from '../Flowchart.types';
import { isSecondaryTask } from '@/utils/Task.helpers';
import {
    getTaskDataFromInstanceTaskObj,
    getTaskDataForTaskInput,
    getTaskDataForTaskOutput,
    getCompatibleTaskDataForAppInput,
} from './Flowchart.store.utils';

export const useGetTaskData = () => {
    const datasets = useFlowchartStore((state) => state.projectDatasets);
    const instanceTask = useFlowchartStore((state) => state.instancesTasksObj);
    const datatypes = useFlowchartStore((state) => state.datatypes);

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

export const useGetTaskDataByDataType = (datatypeId: string, datatypeTags: string[], datatypeTagsPass?: string) => {
    const taskData = useGetTaskData();
    return useMemo(() => {
        if (datatypeTagsPass) {
            return taskData.filter((t) =>
                datatypesAreCompatible(
                    { datatypeId: datatypeId, datatypeTags: datatypeTags },
                    { datatypeId: t.datatype as string, datatypeTags: t.datatypeTags },
                    false
                )
            );
        } else {
            return taskData.filter((t) =>
                datatypesAreCompatible(
                    { datatypeId: datatypeId, datatypeTags: datatypeTags },
                    { datatypeId: t.datatype?._id, datatypeTags: t.datatypeTags },
                    true
                )
            );
        }
    }, [datatypeTagsPass, taskData, datatypeId, datatypeTags]);
};
export const useGetStoreDatasetsByDataType = (
    datatypeId: string,
    datatypeTags: string[],
    datatypeTagsPass?: string
) => {
    const datasets = useFlowchartStore((state) => state.projectDatasets);

    return useMemo(() => {
        if (datatypeTagsPass) {
            return datasets.filter((d) =>
                datatypesAreCompatible(
                    { datatypeId: datatypeId, datatypeTags: datatypeTags },
                    { datatypeId: d.datatype as string, datatypeTags: d.datatype_tags },
                    false
                )
            );
        } else {
            return datasets.filter((d) =>
                datatypesAreCompatible(
                    { datatypeId: datatypeId, datatypeTags: datatypeTags },
                    { datatypeId: d.datatype as string, datatypeTags: d.datatype_tags },
                    true
                )
            );
        }
    }, [datasets, datatypeId, datatypeTags, datatypeTagsPass]);
};

export const useGetProjectDatasetByDatasetId = (datasetId: string | undefined) => {
    const datasets = useFlowchartStore((state) => state.projectDatasets);
    return useMemo(() => {
        if (!datasetId) return undefined;
        return datasets.find((d) => d._id === datasetId);
    }, [datasetId, datasets]);
};
export const useGetRuleByIdentifier = (appRuleIdentifier: string) =>
    useFlowchartStore((state) => {
        return state.rules.find((rule) => rule.appRuleIdentifier === appRuleIdentifier);
    });
export const useGetTasksByRuleId = (ruleId: string | undefined) => {
    const instanceTasksObj = useFlowchartStore((state) => state.instancesTasksObj);
    return useMemo(() => {
        if (!ruleId) return [];
        const matchingTasks: IFlowchartTask[] = [];
        instanceTasksObj.forEach(({ tasks }) => {
            tasks.forEach((task) => {
                if (task.status === ETaskStatus.REMOVED) return;
                if (task.config?._rule && task.config._rule.id === ruleId) matchingTasks.push(task);
            });
        });
        return matchingTasks;
    }, [instanceTasksObj, ruleId]);
};

export const useGetPrimaryTasksForAppIdentifier = (appIdentifier: string) => {
    const instanceTasksObj = useFlowchartStore((state) => state.instancesTasksObj);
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
    const instanceTasksObj = useFlowchartStore((state) => state.instancesTasksObj);
    const allTasks = useMemo(() => {
        return instanceTasksObj.reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[]);
    }, [instanceTasksObj]);

    return useMemo(() => {
        if (!taskId) return undefined;
        return allTasks.find((t) => t._id === taskId);
    }, [allTasks, taskId]);
};

export const useGetStoreTasksByTaskIds = (taskIds: string[]) => {
    const instanceTasksObj = useFlowchartStore((state) => state.instancesTasksObj);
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
    const instancesTasks = useFlowchartStore((state) => state.instancesTasksObj);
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

export const useGetStoreDatatype = (datatypeId: string) => {
    const datatypeMap = useFlowchartStore((state) => state.datatypes);
    return useMemo(() => {
        return datatypeMap.get(datatypeId);
    }, [datatypeMap, datatypeId]);
};

export const useGetPlayground = () => useFlowchartStore((state) => state.playground);
export const useGetInstancesTasksObj = () => useFlowchartStore((state) => state.instancesTasksObj);
export const useGetProjectDatasets = () => useFlowchartStore((state) => state.projectDatasets);
export const useGetFlowchartNodes = () => useFlowchartStore((state) => state.flowchartNodes);
export const useGetFlowchartEdges = () => useFlowchartStore((state) => state.flowchartEdges);
