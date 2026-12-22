import { ETaskStatus } from './Task.model';
import { EBrainlifeServiceName, ITask } from '@/domains/instance/Instance.model';
import { isMongoId } from '@/lib/mongoId';

export const getTaskDependencyFailure = (task: ITask): 'removed' | 'failed' | undefined => {
    if (task.status !== ETaskStatus.FAILED) return;
    const reason = task.status_msg?.trim();
    if (/^Dependency removed\.?$/i.test(reason || '')) return 'removed';
    if (/^Dependency failed\.?$/i.test(reason || '')) return 'failed';
};

// Reruns can retain an old AWS job ID after their resource assignment is cleared.
export const canRequestAwsTaskData = (task: ITask): boolean =>
    !!task._id && !!task.aws_job_id && isMongoId(task.resource_id) && !getTaskDependencyFailure(task);

export const isValidatorService = (taskServiceName: string) => {
    return taskServiceName.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR);
};

export const isSecondaryService = (taskServiceName: string) => {
    return (
        isValidatorService(taskServiceName) ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY
    );
};

export const isPrimaryService = (taskServiceName: string) => {
    return (
        !isSecondaryService(taskServiceName) &&
        !isValidatorService(taskServiceName) &&
        taskServiceName !== EBrainlifeServiceName.BRAINLIFEAPPSTAGE &&
        taskServiceName !== EBrainlifeServiceName.BRAINLIFEAPPSTAGEREFERENCE
    );
};

export const isStagingTask = (task: ITask) => {
    return (
        task.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGE ||
        task.service === EBrainlifeServiceName.BRAINLIFEAPPSTAGEREFERENCE
    );
};
