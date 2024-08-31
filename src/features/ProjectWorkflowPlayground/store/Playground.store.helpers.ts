import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, IInstance, ITask } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ITaskData } from '../ProjectWorkflow.types';

// an instanceTasks object is synonymous with a playground.
// a playground references a single instance, which has multiple tasks
export function getTaskDataFromInstanceTaskObj(
    instanceTask: { tasks: ITask[]; instance: IInstance },
    datasets: IDataset[]
) {
    const taskData: ITaskData[] = [];
    instanceTask.tasks.forEach((task) => {
        if (
            task.status === ETaskStatus.REMOVED ||
            task.status === ETaskStatus.STOP_REQUESTED ||
            task.status === ETaskStatus.STOPPED ||
            task.status === ETaskStatus.FAILED ||
            task.follow_task_id || // this is an automatically generated secondary task (like a validator or a archive task)
            !task.config?._outputs
        ) {
            return [];
        }

        task.config._outputs.forEach((output) => {
            let dataTask = task;
            let dataTaskOutput = output;
            if (output.dtv_task) {
                dataTask = output.dtv_task;
                dataTaskOutput = (output.dtv_task?.config?._outputs || [])[0];
            }

            taskData.push({
                taskOutput: dataTaskOutput,
                dataset: datasets.find((dataset) => dataset._id === dataTaskOutput.dataset_id),
                task: dataTask,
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
