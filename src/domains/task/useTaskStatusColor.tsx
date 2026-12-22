import { ETaskStatus } from './Task.model';
import { statusColors } from '@/domains/task/Task.consts';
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
        case ETaskStatus.OK:
        case ETaskStatus.RUNNING_SYNC:
        case ETaskStatus.WAITING:
        case ETaskStatus.EMPTY:
        case ETaskStatus.REMOVE_REQUESTED:
        case ETaskStatus.REMOVED:
        case undefined:
        default:
            return undefined;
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
            return 'darkblue';
        case ETaskStatus.AMBIGUOUS:
            return 'darkyellow';
        case ETaskStatus.STOPPED:
            return 'orange';
        case ETaskStatus.OK:
        case ETaskStatus.RUNNING_SYNC:
        case ETaskStatus.WAITING:
        case ETaskStatus.EMPTY:
        case ETaskStatus.UNKNOWN:
        case ETaskStatus.STOP_REQUESTED:
        case ETaskStatus.REMOVE_REQUESTED:
        case ETaskStatus.REMOVED:
        case undefined:
        default:
            return 'gray';
    }
}

/** Chart-friendly colors (hex / CSS color names) for donut and pie segments. */
export function getChartColorForTaskStatus(taskStatus: ETaskStatus | undefined) {
    switch (taskStatus) {
        case ETaskStatus.REQUESTED:
            return '#9ccbe6'; // a light tint of statusColors.running
        case ETaskStatus.RUNNING:
        case ETaskStatus.RUNNING_SYNC:
            return statusColors.running;
        case ETaskStatus.WAITING:
        case ETaskStatus.STOP_REQUESTED:
            return 'lightgray';
        case ETaskStatus.FAILED:
            return statusColors.failure;
        case ETaskStatus.FINISHED:
        case ETaskStatus.OK:
            return statusColors.success;
        case ETaskStatus.STOPPED:
            return 'gray';
        case ETaskStatus.UNKNOWN:
        case ETaskStatus.AMBIGUOUS:
        case ETaskStatus.EMPTY:
        case ETaskStatus.REMOVE_REQUESTED:
        case ETaskStatus.REMOVED:
        case undefined:
        default:
            return '#c2c2c2';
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
        case ETaskStatus.AMBIGUOUS:
        case undefined:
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

    const chartColor = useMemo(() => {
        return getChartColorForTaskStatus(taskStatus);
    }, [taskStatus]);

    return {
        muiPaletteColor,
        pastelColor,
        color,
        chartColor,
    };
}

export default useTaskStatusColor;
