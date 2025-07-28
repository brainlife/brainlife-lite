import { ETaskStatus } from '@/models/Instance.model';
import { useMemo } from 'react';

export function getColorForTaskStatus(taskStatus: ETaskStatus | 'collision' | undefined) {
    switch (taskStatus) {
        case ETaskStatus.FINISHED:
            return '#edf7ed';
        case ETaskStatus.RUNNING:
            return '#e5f6fd';
        case ETaskStatus.FAILED:
            return '#fdeded';
        case ETaskStatus.REQUESTED:
            return '#d7f1ffff';
        case 'collision':
            return '#faf8ec';
        default:
            'primary';
    }
}

function useTaskStatusColor(taskStatus: ETaskStatus | undefined) {
    const muiPaletteColor = useMemo(() => {
        switch (taskStatus) {
            case ETaskStatus.OK:
            case ETaskStatus.FINISHED:
                return 'success';
            case ETaskStatus.RUNNING_SYNC:
            case ETaskStatus.WAITING:
            case ETaskStatus.REQUESTED:
            case ETaskStatus.RUNNING:
                return 'info';
            case ETaskStatus.STOPPED:
            case ETaskStatus.STOP_REQUESTED:
            case ETaskStatus.REMOVE_REQUESTED:
            case ETaskStatus.REMOVED:
                return 'warning';
            case ETaskStatus.FAILED:
                return 'error';
            case ETaskStatus.UNKNOWN:
            case ETaskStatus.EMPTY:
            default:
                return 'info';
        }
    }, [taskStatus]);

    const pastelColor = useMemo(() => {
        return getColorForTaskStatus(taskStatus);
    }, [taskStatus]);

    return {
        muiPaletteColor,
        pastelColor,
    };
}

export default useTaskStatusColor;
