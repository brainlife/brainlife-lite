import { ETaskStatus } from '@/domains/instance/Instance.model';
import { useMemo } from 'react';

function useShowTaskActions(taskStatus: ETaskStatus | undefined) {
    const shouldShowRerunButton = useMemo(() => {
        if (taskStatus === undefined) return false;

        return (
            taskStatus === ETaskStatus.FAILED ||
            taskStatus === ETaskStatus.FINISHED ||
            taskStatus === ETaskStatus.REMOVED ||
            taskStatus === ETaskStatus.STOPPED
        );
    }, [taskStatus]);

    const shouldShowStopButton = useMemo(() => {
        if (taskStatus === undefined) return false;

        return taskStatus === ETaskStatus.REQUESTED || taskStatus === ETaskStatus.RUNNING;
    }, [taskStatus]);

    const shouldShowRemoveButton = useMemo(() => {
        if (taskStatus === undefined) return false;

        return taskStatus !== ETaskStatus.REMOVED && taskStatus !== ETaskStatus.REMOVE_REQUESTED;
    }, [taskStatus]);

    return {
        shouldShowRerunButton,
        shouldShowStopButton,
        shouldShowRemoveButton,
    };
}

export default useShowTaskActions;
