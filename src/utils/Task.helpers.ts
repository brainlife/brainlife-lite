import { EDefaultBrainlifeServices } from '@/features/ProjectProcessingPlayground/ProjectProcessingPlayground.types';
import { EBrainlifeServiceName, ITask } from '@/models/Instance.model';

export const isSecondaryValidatorService = (taskServiceName: string) => {
    return taskServiceName.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR);
};

export const isSecondaryTaskServiceName = (taskServiceName: string) => {
    return (
        isSecondaryValidatorService(taskServiceName) ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE ||
        taskServiceName === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY
    );
};

export const getStagingTasksForAppTask = <T extends ITask>(appTask: T, tasks: T[]): T[] => {
    const appTaskInputs = appTask.config?._inputs || [];
    return tasks.filter(
        (task) =>
            task.service === EDefaultBrainlifeServices.APPSTAGE &&
            appTaskInputs.some((input) => input.task_id === task._id)
    );
};

export const getSecondaryTasksForAppTask = <T extends ITask>(appTask: T, tasks: T[]): T[] => {
    return tasks.filter(
        (task) => task.follow_task_id === appTask._id && isSecondaryTaskServiceName(task.service || '')
    );
};
