import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ITaskData } from '../ProjectWorkflow.types';
import { IInstanceAndTasks } from '../hooks/useGetInstanceAndTasksFromId';
import { createTaskDataUniqueIdentifier } from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';

// an instanceTasks object is synonymous with a playground.
// a playground references a single instance, which has multiple tasks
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
            if (
                task.follow_task_id ||
                task.service?.startsWith('brainlife/validator-') ||
                task.service === 'brainlife/app-archive-secondary'
            ) {
                secondaryTasks.push(task);
                return;
            }
            primaryTasks.push(task);
        });
    });

    primaryTasks.forEach((primaryTask) => {
        if (
            primaryTask.status === ETaskStatus.REMOVED ||
            primaryTask.status === ETaskStatus.STOP_REQUESTED ||
            primaryTask.status === ETaskStatus.STOPPED ||
            primaryTask.status === ETaskStatus.FAILED ||
            primaryTask.follow_task_id || // this is an automatically generated secondary task (like a validator or a archive task)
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
            const dtvTask = secondaryTasks.find(({ follow_task_id = '', service = '', config }) => {
                const secondaryOutput = (config?._outputs || [])[0];
                return (
                    service.startsWith('brainlife/validator-') &&
                    follow_task_id === primaryTask._id &&
                    secondaryOutput?.datatype === output.datatype &&
                    secondaryOutput?.id === output.id
                );
            });
            // TODO: handle secondary task
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const secondaryTask: ITask | undefined = undefined;

            if (!primaryTask._id || !output.datatype) return;
            taskData.push({
                taskDataIdentifier: createTaskDataUniqueIdentifier(
                    foundDataset?._id,
                    primaryTask._id,
                    output.datatype,
                    output.datatype_tags || []
                ),
                datasetId: foundDataset?._id,
                id: output.id,
                datatypeId: output.datatype,
                datatypeTags: output.datatype_tags || [],
                subject: (foundDataset?.meta?.subject ||
                    primaryTask.config?._rule?.subject ||
                    output.meta?.subject) as string,
                session: (foundDataset?.meta?.session ||
                    primaryTask.config?._rule?.session ||
                    output.meta?.session) as string,
                tags: output.tags || [],
                desc: foundDataset?.desc || '',
                dtvTaskId: dtvTask?._id,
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
            datatypeTagsMatch(appInput.datatype_tags || [], datatypeTags || [])
        );
    });
}

export function getTaskDataForTaskInputOrOutput(
    taskInputTaskId: string,
    taskInputOrOutput: ITaskInput | ITaskOutput,
    taskData: ITaskData[]
) {
    return taskData.filter((aTaskData) => {
        if (taskInputOrOutput.dataset_id && aTaskData.datasetId) {
            return taskInputOrOutput.dataset_id === aTaskData.datasetId;
        }

        const aTaskId = aTaskData.dtvTaskId ? aTaskData.dtvTaskId : aTaskData.taskId;
        return taskInputTaskId === aTaskId && aTaskData.id === taskInputOrOutput.id;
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
