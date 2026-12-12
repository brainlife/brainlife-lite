import { taskQueries } from '@/domains/task/taskQueries';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function useProcessingSummaryTaskStatuses(groupId: number | undefined) {
    const { data: statusTasks = [], isLoading, isError } = useQuery(taskQueries.project.summaryStatuses(groupId));

    const failedTasks = useMemo(() => statusTasks.filter((task) => task.status === ETaskStatus.FAILED), [statusTasks]);
    const completedTasks = useMemo(
        () => statusTasks.filter((task) => task.status === ETaskStatus.FINISHED),
        [statusTasks]
    );
    const runningTasks = useMemo(
        () => statusTasks.filter((task) => task.status === ETaskStatus.RUNNING),
        [statusTasks]
    );

    return { failedTasks, completedTasks, runningTasks, isLoading, isError };
}

export default useProcessingSummaryTaskStatuses;
