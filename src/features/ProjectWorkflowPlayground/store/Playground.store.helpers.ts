import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ITaskData } from '../ProjectWorkflow.types';
import { IInstanceAndTasks } from '../hooks/useGetInstanceAndTasksFromId';

// an instanceTasks object is synonymous with a playground.
// a playground references a single instance, which has multiple tasks
export function getTaskDataFromInstanceTaskObj(instanceTask: IInstanceAndTasks, datasets: IDataset[]) {
    const taskData: ITaskData[] = [];

    const secondaryTasks: ITask[] = [];
    const primaryTasks: ITask[] = [];
    instanceTask.tasks.forEach((task) => {
        if (task.follow_task_id) {
            secondaryTasks.push(task);
            return;
        }
        if (task.service?.startsWith('brainlife/validator-') || task.service === 'brainlife/app-archive-secondary') {
            secondaryTasks.push(task);
            return;
        }
        primaryTasks.push(task);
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
            const foundDataset = datasets.find((dataset) => dataset._id === output.dataset_id);
            const dtvTask = secondaryTasks.find(({ follow_task_id = '', service = '', config }) => {
                const secondaryOutput = (config?._outputs || [])[0];
                return (
                    service.startsWith('brainlife/validator-') &&
                    follow_task_id === primaryTask._id &&
                    secondaryOutput?.datatype === output.datatype &&
                    secondaryOutput?.id === output.id
                );
            });
            const secondaryTask = undefined;
            taskData.push({
                taskOutput: output,
                dataset: foundDataset,
                task: primaryTask,
                dtvTask: dtvTask,
                secondaryTask: secondaryTask,
            });
        });
    });

    return taskData;
}

export function getCompatibleTaskDataForInput(appInput: IApp['inputs'][0], taskData: ITaskData[]) {
    return taskData.filter(({ taskOutput }) => {
        return (
            (appInput.datatype as IDataType)?._id === taskOutput.datatype &&
            datatypeTagsMatch(appInput.datatype_tags || [], taskOutput.datatype_tags || [])
        );
    });
}
