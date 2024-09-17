import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ITaskData } from '../ProjectWorkflow.types';
import { IInstanceAndTasks } from '../hooks/useGetInstanceAndTasksFromId';
import {
    createAppRuleIdentifier,
    createDatatypeIdentifier,
    createTaskDataUniqueIdentifier,
} from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';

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
            primaryTask.status === ETaskStatus.REMOVE_REQUESTED ||
            primaryTask.status === ETaskStatus.STOP_REQUESTED ||
            primaryTask.status === ETaskStatus.STOPPED ||
            primaryTask.status === ETaskStatus.FAILED ||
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
                datatypeIdentifier: createDatatypeIdentifier(output.datatype, output.datatype_tags || []),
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

export function getTaskDataForTaskInput(taskInput: ITaskInput, taskData: ITaskData[]) {
    return taskData.filter((aTaskData) => {
        if (taskInput.dataset_id && aTaskData.datasetId) {
            return taskInput.dataset_id === aTaskData.datasetId;
        }

        const taskInputDataIdentifier = createDatatypeIdentifier(
            taskInput.datatype || '',
            taskInput.datatype_tags || []
        );

        // inputs take in the secondary tasks as arguments. If there was a validation step, we need to compare that ID instead
        const aTaskId = aTaskData.dtvTaskId ? aTaskData.dtvTaskId : aTaskData.taskId;
        return taskInput.task_id === aTaskId && aTaskData.datatypeIdentifier === taskInputDataIdentifier;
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

// if we have rules, then we create nodes based on those rules and rule configs.
// if we don't have rules, then we create nodes based on unnique tasks.
export const createGraphAppOrRuleNodes = (
    rules: (IProjectPipelineRule & { appRuleIdentifier: string })[],
    instancesTasks: IInstanceAndTasks[]
): {
    appId: string;
    appConfig: IAppConfig;
    appInputs: IApp['inputs'];
    appOutputs: IApp['outputs'];
}[] => {
    if (rules.length > 0) {
        const uniqueAppNodes = rules
            .filter((r) => !r.removed)
            .map(({ app, config }) => {
                if (typeof app === 'string') throw new Error('app must be an object');
                return {
                    appId: app?._id as string,
                    appConfig: config as IAppConfig,
                    appInputs: app?.inputs || [],
                    appOutputs: app?.outputs || [],
                };
            });
        return uniqueAppNodes;
    } else {
        const taskConfigMap = new Map<string, IFlowchartTask>();
        const allTasks = instancesTasks
            .reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[])
            .filter(
                (t) =>
                    t.status !== ETaskStatus.REMOVED &&
                    t.status !== ETaskStatus.REMOVE_REQUESTED &&
                    !t.follow_task_id &&
                    !t.service?.startsWith('brainlife/validator-') &&
                    t.service !== 'brainlife/app-archive-secondary'
            );
        allTasks.forEach((task) => {
            if (!task?.config?._app) return;
            const appId = typeof task.config._app === 'string' ? task.config._app : task.config._app._id;
            const appRuleIdentifier = createAppRuleIdentifier(appId, task.config);
            taskConfigMap.set(appRuleIdentifier, task);
        });
        return Array.from(taskConfigMap).map(([, task]) => {
            return {
                appId: task.config?._app as string,
                appConfig: task.config as IAppConfig,
                appInputs: (task.config?._inputs || []) as IApp['inputs'],
                appOutputs: (task.config?._outputs || []) as IApp['outputs'],
            };
        });
    }
};
