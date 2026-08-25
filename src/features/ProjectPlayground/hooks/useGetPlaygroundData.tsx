import { datasetQueries } from '@/hooks/datasetQueries';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { IDataType } from '@/models/App.model';
import { EBrainlifeServiceName, ETaskStatus, ITask, ITaskOutputSource } from '@/models/Instance.model';
import { isSecondaryTaskServiceName } from '@/utils/Task.helpers';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { v4 as uuid } from 'uuid';

export interface IPlaygroundData {
    taskDataId: string;
    datasetId?: string;
    datatypeTags?: string[];
    inputOrOutputId?: string; // data type id (same as output id)
    subject?: string;
    session?: string;
    annotations?: string[];
    desc?: string;
    datatype?: IDataType;
    dtvTaskId?: string;
    dtaTaskId?: string;
    secondaryTaskId?: string;
    taskId?: string;
    source?: ITaskOutputSource;
}

function useGetPlaygroundData(instanceId: string | undefined) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: instanceTasks, isLoading: getInstanceTasksIsLoading } = useQuery(
        instanceTasksCompositeQueries.instance.allTasks(instanceId)
    );
    const { data: datasets, isLoading: getDatasetIsLoading } = useQuery(
        datasetQueries.project.id(projectId, undefined)
    );
    const { data: datatypesMap, isLoading: getDatatypesMapIsLoading } = useQuery(datatypeQueries.datatypeMap());

    const data = useMemo(() => {
        if (
            getInstanceTasksIsLoading ||
            getDatasetIsLoading ||
            getDatatypesMapIsLoading ||
            !instanceTasks ||
            !datasets ||
            !datatypesMap
        )
            return [];

        // We assign identifiers to them as brainlife itself doesn't have a clear definition of TaskData
        const validDatasets = datasets.datasets.filter((dataset) => {
            return !dataset.removed && !!dataset.prov;
        });
        const taskData: IPlaygroundData[] = [];
        const secondaryTasks: ITask[] = [];
        const primaryTasks: ITask[] = [];

        instanceTasks.tasks.forEach((task) => {
            if (task.status === ETaskStatus.REMOVED || task.status === ETaskStatus.REMOVE_REQUESTED) return;

            // A task will spawn a secondary task and set its task_id as the follow_task_id in the spawned task
            if (task.follow_task_id || isSecondaryTaskServiceName(task.service || '')) {
                secondaryTasks.push(task);
            } else {
                primaryTasks.push(task);
            }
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
                // validators will only have one output, which is the datatype that is being validated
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
                    inputOrOutputId: output.id,
                    // this should be (dataset.datatype_tags || output.datatype_tags) but the BE does not handle datatype tags
                    // added by the app itself (so the task inputs/outputs are not updated with the latest datatype tags)
                    datatypeTags: (output.datatype_tags || []).sort(),
                    subject: (foundDataset?.meta?.subject ||
                        primaryTask.config?._rule?.subject ||
                        output.meta?.subject) as string,
                    session: (foundDataset?.meta?.session ||
                        primaryTask.config?._rule?.session ||
                        output.meta?.session) as string,
                    annotations: output.tags || [],
                    desc: foundDataset?.desc || '',
                    dtvTaskId: dtvTask?._id,
                    dtaTaskId: dtaTask?._id,
                    secondaryTaskId: undefined,
                    taskId: primaryTask?._id,
                    datatype: datatypesMap.get(output.datatype)?.datatype,
                    source: output.source,
                });
            });
        });

        return taskData;
    }, [
        datasets,
        datatypesMap,
        getDatasetIsLoading,
        getDatatypesMapIsLoading,
        getInstanceTasksIsLoading,
        instanceTasks,
    ]);

    return { data, isLoading: getInstanceTasksIsLoading || getDatasetIsLoading || getDatatypesMapIsLoading };
}

export default useGetPlaygroundData;
