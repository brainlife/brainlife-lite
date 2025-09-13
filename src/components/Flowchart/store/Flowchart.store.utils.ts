// Create a core singular truth describing all the TaskData objects that exist within the context of this playground.

import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { ITaskData } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { EBrainlifeServiceName, ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { datatypesAreCompatible, tagsMatch } from '@/utils/Datatype.helpers';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { v4 as uuid } from 'uuid';

// We assign identifiers to them as brainlife itself doesn't have a clear definition of TaskData
export function getTaskDataFromInstanceTaskObj(
    instancesTasks: IInstanceAndTasks[],
    datasets: IDataset[],
    datatypes: Map<string, IDataType>
) {
    const validDatasets = datasets.filter((dataset) => {
        return !dataset.removed && !!dataset.prov;
    });
    const taskData: ITaskData[] = [];
    const secondaryTasks: ITask[] = [];
    const primaryTasks: ITask[] = [];

    instancesTasks.forEach(({ tasks }) => {
        tasks.forEach((task) => {
            if (task.status === ETaskStatus.REMOVED || task.status === ETaskStatus.REMOVE_REQUESTED) {
                return;
            }

            /**
             * A task will spawn a secondary task and set its task_id as the follow_task_id in the spawned task
             */
            if (task.follow_task_id || isSecondaryTaskServiceName(task.service || '')) {
                secondaryTasks.push(task);
                return;
            }
            primaryTasks.push(task);
        });
    });

    primaryTasks.forEach((primaryTask) => {
        if (
            primaryTask.status === ETaskStatus.REMOVED ||
            primaryTask.status === ETaskStatus.REMOVE_REQUESTED ||
            primaryTask.status === ETaskStatus.STOP_REQUESTED ||
            primaryTask.status === ETaskStatus.STOPPED ||
            !primaryTask.config?._outputs
        ) {
            return;
        }

        primaryTask.config._outputs.forEach((output) => {
            const foundDataset = validDatasets.find((dataset) => {
                if (output.dataset_id) {
                    return dataset._id === output.dataset_id;
                } else {
                    const provMatches =
                        dataset.prov?.task_id === primaryTask?._id ||
                        dataset.prov?.task?.follow_task_id === primaryTask._id;
                    return provMatches && dataset.prov?.output_id === output.id;
                }
            });
            // if the primary task datatype supports a validator, and that validator has been run, we find it here
            const dtvTask = secondaryTasks.find(({ follow_task_id = '', service = '', config }) => {
                const secondaryOutput = (config?._outputs || [])[0];
                return (
                    service.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR) &&
                    follow_task_id === primaryTask._id &&
                    secondaryOutput?.datatype === output.datatype &&
                    secondaryOutput?.id === output.id
                );
            });

            // if the config has been set to archive the data after a successful run, then the primary task (or dtv task if it exists)
            // will spawn a secondary task that will archive the data.
            const dtaTask = secondaryTasks.find(({ service = '', deps_config }) => {
                const sourceTaskId = deps_config?.[0]?.task;
                if (!sourceTaskId) return false;
                const taskDataId = dtvTask?._id ? dtvTask?._id : primaryTask._id;
                return service.startsWith(EBrainlifeServiceName.BRAINLIFEAPPARCHIVE) && sourceTaskId === taskDataId;
            });

            // TODO: handle secondary task
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const secondaryTask: ITask | undefined = undefined;

            if (!primaryTask._id || !output.datatype) return;
            taskData.push({
                taskDataId: uuid(),
                datasetId: foundDataset?._id,
                id: output.id,
                datatypeId: output.datatype,
                // this should be (dataset.datatype_tags || output.datatype_tags) but the BE does not handle datatype tags
                // added by the app itself (so the task inputs/outputs are not updated with the latest datatype tags)
                datatypeTags: (output.datatype_tags || []).sort(),
                subject: (foundDataset?.meta?.subject ||
                    primaryTask.config?._rule?.subject ||
                    output.meta?.subject) as string,
                session: (foundDataset?.meta?.session ||
                    primaryTask.config?._rule?.session ||
                    output.meta?.session) as string,
                tags: output.tags || [],
                desc: foundDataset?.desc || '',
                dtvTaskId: dtvTask?._id,
                dtaTaskId: dtaTask?._id,
                secondaryTaskId: undefined,
                taskId: primaryTask?._id,
                datatype: datatypes.get(output.datatype),
            });
        });
    });

    return taskData;
}

export function getCompatibleTaskDataForAppInput(appInput: IApp['inputs'][0], taskData: ITaskData[]) {
    return taskData.filter(({ datatypeId, datatypeTags }) => {
        return (
            (appInput.datatype as IDataType)?._id === datatypeId &&
            tagsMatch(appInput.datatype_tags || [], datatypeTags || [], false)
        );
    });
}

export function getTaskDataForTaskInput(taskInput: ITaskInput, taskData: ITaskData[]) {
    return taskData.filter((aTaskData) => {
        if (taskInput.dataset_id && aTaskData.datasetId) {
            return taskInput.dataset_id === aTaskData.datasetId;
        }

        // There are three cases:
        // 1. If there was a validation step (dtvTask), we need to compare that taskk ID instead.
        // 2. HOWEVER there is an exception, which is when a task is dependent on another app to finish before it can start. It seems that in this case, the data from the previous
        // app is fed into the next app without waiting for the secondary validation to run. In this case, the input references the original task.
        // 3. No validation task was run. In this case, we just compare the normal task ID
        return (
            (aTaskData.dtvTaskId === taskInput.task_id || aTaskData.taskId === taskInput.task_id) &&
            datatypesAreCompatible(
                {
                    datatype: taskInput.datatype,
                    datatypeTags: taskInput.datatype_tags || [],
                },
                {
                    datatype: aTaskData.datatypeId,
                    datatypeTags: aTaskData.datatypeTags || [],
                },
                true
            )
        );
    });
}

export function getTaskDataForTaskOutput(outputTaskId: string, taskOutput: ITaskOutput, taskData: ITaskData[]) {
    return taskData.filter((aTaskData) => {
        if (taskOutput.dataset_id && aTaskData.datasetId) {
            return taskOutput.dataset_id === aTaskData.datasetId;
        }

        // even if there are validation tasks, outputs refer to the initial task itself
        return outputTaskId === aTaskData.taskId && aTaskData.id === taskOutput.id;
    });
}

export const getStoreTaskById = (taskId: string, instancesTasksObj: IInstanceAndTasks[]) => {
    for (const { tasks } of instancesTasksObj) {
        for (const task of tasks) {
            if (task._id === taskId) return task;
        }
    }
};

export const getTaskOutput = (taskId: string, outputId: string, instancesTasksObj: IInstanceAndTasks[]) => {
    const task = getStoreTaskById(taskId, instancesTasksObj);
    return task?.config?._outputs?.find((output) => output.id === outputId);
};
