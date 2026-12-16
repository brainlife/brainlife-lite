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

export const getInputTasksForAppTask = <T extends ITask>(appTask: T, tasks: T[]): T[] => {
    const appTaskInputs = appTask.config?._inputs || [];
    return tasks.filter((task) => appTaskInputs.some((input) => input.task_id === task._id));
};

export const getSecondaryTasksForAppTask = <T extends ITask>(appTask: T, tasks: T[]): T[] => {
    return tasks.filter((task) => {
        if (!isSecondaryService(task.service || '')) return false;

        if (task.follow_task_id) {
            // validator tasks
            return task.follow_task_id === appTask._id;
        } else if (task.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE && task.deps_config) {
            // app-archive
            // find the parent tasks for all deps (will be a validator task), and see if any of them is the app task. If so, return true as this has sprouted from the original app task
            const parentTasks = task.deps_config.map((dep) => tasks.find((t) => t._id === dep.task));
            // a parent of an archive task would be an app task or a validator task
            return parentTasks.some(
                (parentTask) => parentTask?._id === appTask._id || parentTask?.follow_task_id === appTask._id
            );
        } else if (task.config?.requests) {
            // app-secondary-archive
            return task.config.requests.some((request) => request.task_id === appTask._id);
        } else {
            // generic case
            return task.deps_config?.some((dep) => dep.task === appTask._id);
        }
    });
};
