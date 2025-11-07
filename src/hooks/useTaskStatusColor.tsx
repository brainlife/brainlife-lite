import { ETaskStatus } from '@/models/Instance.model';
import { useMemo } from 'react';

export function getPastelColorForTaskStatus(taskStatus: ETaskStatus | undefined) {
    switch (taskStatus) {
        case ETaskStatus.FINISHED:
            return '#edf7ed';
        case ETaskStatus.RUNNING:
            return '#e5f6fd';
        case ETaskStatus.FAILED:
            return '#fdeded';
        case ETaskStatus.REQUESTED:
            return '#d7f1ffff';
        case ETaskStatus.UNKNOWN:
        case ETaskStatus.AMBIGUOUS:
            return '#f0eddf';
        case ETaskStatus.STOPPED:
        case ETaskStatus.STOP_REQUESTED:
            return '#ffe3b1';
        default:
            'var(--mui-palette-primary-main)';
    }
}

export function getColorForTaskStatus(taskStatus: ETaskStatus | undefined) {
    switch (taskStatus) {
        case ETaskStatus.FINISHED:
            return 'green';
        case ETaskStatus.RUNNING:
            return 'blue';
        case ETaskStatus.FAILED:
            return 'red';
        case ETaskStatus.REQUESTED:
            return 'var(--mui-palette-info-main)';
        case ETaskStatus.AMBIGUOUS:
            return 'var(--mui-palette-warning-dark)';
        case ETaskStatus.STOPPED:
            return 'orange';
        default:
            return 'gray';
    }
}

export function getMuiPaletteColorForTaskStatus(taskStatus: ETaskStatus | undefined) {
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
}

function useTaskStatusColor(taskStatus: ETaskStatus | undefined) {
    const muiPaletteColor = useMemo(() => {
        return getMuiPaletteColorForTaskStatus(taskStatus);
    }, [taskStatus]);

    const pastelColor = useMemo(() => {
        return getPastelColorForTaskStatus(taskStatus);
    }, [taskStatus]);

    const color = useMemo(() => {
        return getColorForTaskStatus(taskStatus);
    }, [taskStatus]);

    return {
        muiPaletteColor,
        pastelColor,
        color,
    };
}

export default useTaskStatusColor;
