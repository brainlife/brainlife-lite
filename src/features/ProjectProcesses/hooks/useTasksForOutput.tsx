import { EDatasetStatus } from '@/models/Dataset.model';
import { datasetQueries } from '@/hooks/datasetQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetDataTypeById from '@/hooks/useGetDataTypeById';
import { EBrainlifeServiceName, ETaskStatus, ITask, ITaskOutput } from '@/models/Instance.model';
import { isValidatorService } from '@/utils/Task.helpers';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function useTasksForOutput(appTask: ITask | undefined, output: ITaskOutput, secondaryTasks: ITask[]) {
    const { projectId } = useParams<{ projectId: string }>();
    const {
        data: rules,
        isLoading: getRulesIsLoading,
        isError: getRulesIsError,
    } = useQuery(ruleQueries.projects.id(projectId));
    const {
        data: projectDatasets,
        isLoading: getProjectDatasetsIsLoading,
        isError: getProjectDatasetsIsError,
    } = useQuery(datasetQueries.project.id(projectId, appTask?.config?._rule?.subject ?? undefined));
    const {
        data: datatype,
        isLoading: getDatatypeIsLoading,
        isError: getDatatypeIsError,
    } = useGetDataTypeById(output.datatype);

    const rule = useMemo(() => {
        return rules?.find((rule) => rule._id === appTask?.config?._rule?.id);
    }, [appTask?.config?._rule?.id, rules]);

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
            if (dataset.prov.task_id !== appTask?._id && dataset.prov.task?.follow_task_id !== appTask?._id)
                return false;
            if (dataset.prov.output_id !== output.id) return false;
            return true;
        });

        const foundDirectChildArchiveTask = secondaryTasks.find(
            (task) =>
                task.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE &&
                task.deps_config &&
                task.deps_config[0].task === appTask?._id &&
                task.deps_config[0].subdirs?.includes(output.id || '')
        );

        const foundValidatorTaskForOutput = secondaryTasks.find(
            (task) =>
                isValidatorService(task.service ?? '') &&
                task.follow_task_id === appTask?._id &&
                task.config?._outputs &&
                task.config._outputs[0].id === output.id
        );

        let isValidated = false;
        if (foundValidatorTaskForOutput === undefined) {
            isValidated = false;
        } else if (foundValidatorTaskForOutput.status === ETaskStatus.FINISHED) {
            isValidated = true;
        } else if (foundValidatorTaskForOutput.status === ETaskStatus.REMOVED) {
            if (
                foundValidatorTaskForOutput.fail_date === undefined ||
                foundValidatorTaskForOutput.finish_date === undefined
            ) {
                isValidated = false;
            } else {
                isValidated = foundValidatorTaskForOutput.finish_date > foundValidatorTaskForOutput.fail_date;
            }
        }

        // there should only be one secondary archive task per output
        // a secondary archive task can be spawned as a direct child of a validator task, or a direct child of an appTask (if the app task has no validator, but supports group analysis)
        const foundSecondaryArchiveTask = secondaryTasks.find((secondary) => {
            if (secondary.service !== EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY) return false;
            secondary.config?.requests?.[0]?.output?.id && secondary.config?.requests[0].output.id === output.id;
        });

        return {
            dataset: foundArchivedDataset,
            archiveTask: foundDirectChildArchiveTask,
            secondaryArchiveTask: foundSecondaryArchiveTask,
            validatorTask: foundValidatorTaskForOutput,
            isValidating: foundValidatorTaskForOutput && foundValidatorTaskForOutput.status === ETaskStatus.RUNNING,
            isValidated: isValidated,
            validationFailed: foundValidatorTaskForOutput && foundValidatorTaskForOutput.status === ETaskStatus.FAILED,
            shouldValidate: !!datatype?.validator,
            isArchiving: foundDirectChildArchiveTask && foundDirectChildArchiveTask.status === ETaskStatus.RUNNING,
            isArchived: !!foundArchivedDataset,
            archiveFailed:
                (foundDirectChildArchiveTask && foundDirectChildArchiveTask.status === ETaskStatus.FAILED) ||
                (foundArchivedDataset?.status && foundArchivedDataset.status === EDatasetStatus.FAILED),
            shouldArchive: !!output.id && rule?.archive?.[output.id].do === true,
        };
    }, [appTask?._id, datatype?.validator, output.id, projectDatasets?.datasets, rule?.archive, secondaryTasks]);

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
