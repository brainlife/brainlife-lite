import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { IInstance, ITask } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';

// an instanceTasks object is synonymous with a playground.
// a playground references a single instance, which has multiple tasks
export function getDatasetsForInstanceTasks(
    instanceTask: { tasks: ITask[]; instance: IInstance },
    datasets: IDataset[]
) {
    const pipelineDatasets = new Map<string, ITask>();
    instanceTask.tasks.forEach((task) => {
        (task.config?._outputs || []).forEach((output) => {
            if (output.dataset_id) pipelineDatasets.set(output.dataset_id, task);
        });
    });

    return (datasets || [])
        .filter((dataset) => dataset._id && pipelineDatasets.has(dataset._id))
        .map((dataset) => ({
            dataset: dataset,
            task: pipelineDatasets.get(dataset._id as string) as ITask,
        }));
}

export function getDatasetsForInstanceTasksInput(
    input: IApp['inputs'][0],
    datasetTasks: { dataset: IDataset; task: ITask }[]
) {
    const inputDatasets = datasetTasks.filter(
        (data) => data.dataset.datatype?._id === (input.datatype as IDataType)?._id
    );
    return inputDatasets.filter((data) => {
        return datatypeTagsMatch(input.datatype_tags || [], data.dataset.datatype_tags || []);
    });
}
