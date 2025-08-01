import { EBrainlifeServiceName, ITask } from '@/models/Instance.model';
import { useMemo } from 'react';

export function isValidatorTaskOfAppTask(appTask: ITask, candidate: ITask) {
    return (
        candidate.service?.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR) &&
        appTask._id === candidate.follow_task_id
    );
}

export function isSecondaryArchiveTaskOfAppTask(appTask: ITask, candidate: ITask) {
    return (
        candidate.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY &&
        candidate.config?.requests &&
        candidate.config.requests.some((request) => request.task_id === appTask._id)
    );
}

function useCategorizedSecondaryTasks(appTask: ITask, tasks: ITask[]) {
    return useMemo(() => {
        const validatorTasks: ITask[] = [];
        const archiveTasks: ITask[] = [];
        const secondaryArchiveTasks: ITask[] = [];

        tasks.forEach((task) => {
            if (isValidatorTaskOfAppTask(appTask, task)) {
                // VALIDATOR TASKS
                validatorTasks.push(task);
            } else if (task.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE) {
                // APP-ARCHIVE TASKS

                // find the parent tasks for all deps (will be a validator task), and see if any of them is the app task.
                // If so, return true as this task sprouted from the original app task
                const parentTasks = (task.deps_config || []).map((dep) => {
                    if (appTask._id === dep.task) {
                        return appTask;
                    } else {
                        return tasks.find((t) => t._id === dep.task);
                    }
                });
                // a parent of an archive task will be either the app task or a validator task
                if (
                    parentTasks.some((parentTask) => {
                        return (
                            !!parentTask &&
                            (parentTask?._id === appTask._id || isValidatorTaskOfAppTask(appTask, parentTask))
                        );
                    })
                ) {
                    archiveTasks.push(task);
                }
            } else if (isSecondaryArchiveTaskOfAppTask(appTask, task)) {
                // APP-SECONDARY-ARCHIVE TASKS
                secondaryArchiveTasks.push(task);
            }
        });

        return {
            validatorTasks,
            archiveTasks,
            secondaryArchiveTasks,
        };
    }, [appTask, tasks]);
}

export default useCategorizedSecondaryTasks;
