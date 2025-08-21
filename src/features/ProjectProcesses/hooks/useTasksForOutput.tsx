import useGetDatasetsForProject from '@/hooks/useGetDatasetForProject';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import useGetRulesForProject from '@/hooks/useGetRulesForProject';
import { ETaskStatus, ITask, ITaskOutput } from '@/models/Instance.model';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useCategorizedSecondaryTasks from './useCategorizeSecondaryTasks';
import { EDatasetStatus } from '@/components/TaskDataArchiveStatusChakra';

function useTasksForOutput(appTask: ITask, output: ITaskOutput, tasks: ITask[]) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: rules, isLoading: getRulesIsLoading, isError: getRulesIsError } = useGetRulesForProject(projectId);
    const {
        data: projectDatasets,
        isLoading: getProjectDatasetsIsLoading,
        isError: getProjectDatasetsIsError,
    } = useGetDatasetsForProject(projectId, appTask.config?._rule?.subject ?? undefined);
    const {
        data: datatype,
        isLoading: getDatatypeIsLoading,
        isError: getDatatypeIsError,
    } = useGetDataTypeById(output.datatype);

    const rule = useMemo(() => {
        return rules?.find((rule) => rule._id === appTask.config?._rule?.id);
    }, [appTask.config?._rule?.id, rules]);

    const { secondaryArchiveTasks, validatorTasks, archiveTasks } = useCategorizedSecondaryTasks(appTask, tasks);

    const {
        dataset,
        archiveTask,
        secondaryArchiveTask,
        validatorTask,
        isValidating,
        isValidated,
        shouldValidate,
        isArchiving,
        isArchived,
        shouldArchive,
        validationFailed,
        archiveFailed,
    } = useMemo(() => {
        const foundArchivedDataset = projectDatasets?.datasets.find((dataset) => {
            if (dataset.removed) return false;
            if (!dataset.prov) return false;
            if (dataset.prov.task_id !== appTask._id && dataset.prov.task?.follow_task_id !== appTask._id) return false;
            if (dataset.prov.output_id !== output.id) return false;
            return true;
        });

        const foundDirectChildArchiveTask = archiveTasks.find(
            (archiveTask) =>
                archiveTask.deps_config &&
                archiveTask.deps_config[0].task === appTask._id &&
                archiveTask.deps_config[0].subdirs?.includes(output.id || '')
        );

        const foundValidatorTask = validatorTasks.find(
            (validatorTask) => validatorTask.config?._outputs && validatorTask.config._outputs[0].id === output.id
        );

        // there should only be one secondary archive task per output
        // a secondary archive task can be spawned as a direct child of a validator task, or a direct child of an appTask (if the app task has no validator, but supports group analysis)
        const foundSecondaryArchiveTask = secondaryArchiveTasks.find((secondary) => {
            secondary.config?.requests?.[0]?.output?.id && secondary.config?.requests[0].output.id === output.id;
        });

        return {
            dataset: foundArchivedDataset,
            archiveTask: foundDirectChildArchiveTask,
            secondaryArchiveTask: foundSecondaryArchiveTask,
            validatorTask: foundValidatorTask,
            isValidating: foundValidatorTask && foundValidatorTask.status === ETaskStatus.RUNNING,
            isValidated: foundValidatorTask && foundValidatorTask.status === ETaskStatus.FINISHED,
            validationFailed: foundValidatorTask && foundValidatorTask.status === ETaskStatus.FAILED,
            shouldValidate: !!datatype?.validator,
            isArchiving: foundDirectChildArchiveTask && foundDirectChildArchiveTask.status === ETaskStatus.RUNNING,
            isArchived: !!foundArchivedDataset,
            archiveFailed:
                (foundDirectChildArchiveTask && foundDirectChildArchiveTask.status === ETaskStatus.FAILED) ||
                (foundArchivedDataset?.status && foundArchivedDataset.status === EDatasetStatus.FAILED),
            shouldArchive: !!output.id && rule?.archive?.[output.id].do === true,
        };
    }, [
        appTask._id,
        archiveTasks,
        datatype?.validator,
        output.id,
        projectDatasets?.datasets,
        rule?.archive,
        secondaryArchiveTasks,
        validatorTasks,
    ]);

    return {
        dataset,
        archiveTask,
        secondaryArchiveTask,
        validatorTask,
        isValidating,
        isValidated,
        shouldValidate,
        validationFailed,
        isArchiving,
        isArchived,
        shouldArchive,
        archiveFailed,
        isLoading: getRulesIsLoading || getProjectDatasetsIsLoading || getDatatypeIsLoading,
        isError: getRulesIsError || getProjectDatasetsIsError || getDatatypeIsError,
    };
}

export default useTasksForOutput;
