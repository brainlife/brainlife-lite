import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { EBrainlifeServiceName, ETaskStatus, ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { datatypeTagsMatch } from '../ProjectWorkflow.helpers';
import { ITaskData } from '../ProjectWorkflow.types';
import {
    createAppRuleIdentifier,
    createDatatypeIdentifier,
    createTaskDataUniqueIdentifier,
} from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import { IProjectPipelineRule } from '@/models/Pipeline.model';
import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPipeline/hooks/useGetInstancesAndTasksFromGroupId';

// Create a core singular truth describing all the TaskData objects that exist within the context of this playground.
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

            if (task.follow_task_id || isSecondaryTask(task.service || '')) {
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
            // data validation task, run if the datatype supports a validator
            const dtvTask = secondaryTasks.find(({ follow_task_id = '', service = '', config }) => {
                const secondaryOutput = (config?._outputs || [])[0];
                return (
                    service.startsWith('brainlife/validator-') &&
                    follow_task_id === primaryTask._id &&
                    secondaryOutput?.datatype === output.datatype &&
                    secondaryOutput?.id === output.id
                );
            });

            // data archive task, run if the app is set to archive the data once the validation of the app output is complete.
            // this is dependant on the dtvTask existing, unless the datatype does not support a validator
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
                taskDataIdentifier: createTaskDataUniqueIdentifier(
                    foundDataset?._id,
                    primaryTask._id,
                    output.datatype,
                    output.datatype_tags || []
                ),
                datasetId: foundDataset?._id,
                id: output.id,
                datatypeId: output.datatype,
                datatypeTags: (foundDataset?.datatype_tags || output.datatype_tags || []).sort(),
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

        // There are three cases:
        // 1. If there was a validation step (dtvTask), we need to compare that taskk ID instead.
        // 2. HOWEVER there is an exception, which is when a task is dependent on another app to finish before it can start. It seems that in this case, the data from the previous
        // app is fed into the next app without waiting for the secondary validation to run. In this case, the input references the original task.
        // 3. No validation task was run. In this case, we just compare the normal task ID
        return (
            (aTaskData.dtvTaskId === taskInput.task_id || aTaskData.taskId === taskInput.task_id) &&
            aTaskData.datatypeIdentifier === taskInputDataIdentifier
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

export const isSecondaryTask = (taskServiceName: string) => {
    return (
        taskServiceName.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR) ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY
    );
};

// if we have rules, then we create nodes based on those rules and rule configs and any apps that dont fit under those rules
// if we don't have rules, then we just create nodes based on unnique tasks.
export const createGraphAppOrRuleNodes = (
    rules: (IProjectPipelineRule & { appRuleIdentifier: string })[],
    instancesTasks: IInstanceAndTasks[]
): {
    ruleId: string | undefined;
    appId: string;
    appConfig: IAppConfig;
    appInputs: IApp['inputs'];
    appOutputs: IApp['outputs'];
}[] => {
    if (rules.length > 0) {
        const uniqueAppNodes = rules
            .filter((r) => !r.removed)
            .map(({ _id, app, config }) => {
                if (typeof app === 'string') throw new Error('app must be an object');
                return {
                    ruleId: _id,
                    appId: app?._id as string,
                    appConfig: config as IAppConfig,
                    appInputs: app?.inputs || [],
                    appOutputs: app?.outputs || [],
                };
            });
        return uniqueAppNodes;
    } else {
        const taskConfigMap = new Map<string, IFlowchartTask>();
        const validTasks = instancesTasks
            .reduce((acc, { tasks }) => [...acc, ...tasks], [] as IFlowchartTask[])
            .filter(
                (t) =>
                    t.status !== ETaskStatus.REMOVED &&
                    t.status !== ETaskStatus.REMOVE_REQUESTED &&
                    !t.follow_task_id &&
                    !t.service?.startsWith('brainlife/validator-') &&
                    t.service !== 'brainlife/app-archive-secondary'
            );
        validTasks.forEach((task) => {
            if (!task?.config?._app) return;
            const appId = typeof task.config._app === 'string' ? task.config._app : task.config._app._id;
            const appRuleIdentifier = createAppRuleIdentifier(appId, task.config);
            taskConfigMap.set(appRuleIdentifier, task);
        });
        return Array.from(taskConfigMap).map(([, task]) => {
            return {
                ruleId: undefined,
                appId: task.config?._app as string,
                appConfig: task.config as IAppConfig,
                appInputs: (task.config?._inputs || []) as IApp['inputs'],
                appOutputs: (task.config?._outputs || []) as IApp['outputs'],
            };
        });
    }
};
