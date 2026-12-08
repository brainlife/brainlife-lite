import { getChartColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { IDonutChartSegment } from './DonutChart';

export const buildStatusSegments = (taskStatuses: ETaskStatus[]) => {
    const statusesObj: {
        [key in ETaskStatus]?: IDonutChartSegment;
    } = {
        [ETaskStatus.REQUESTED]: {
            label: 'Requested',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.REQUESTED),
        },
        [ETaskStatus.RUNNING]: {
            label: 'Running',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.RUNNING),
        },
        [ETaskStatus.WAITING]: {
            label: 'Waiting',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.WAITING),
        },
        [ETaskStatus.FAILED]: {
            label: 'Failed',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.FAILED),
        },
        [ETaskStatus.FINISHED]: {
            label: 'Finished',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.FINISHED),
        },
        [ETaskStatus.STOP_REQUESTED]: {
            label: 'Stop Requested',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.STOP_REQUESTED),
        },
        [ETaskStatus.STOPPED]: {
            label: 'Stopped',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.STOPPED),
        },
        [ETaskStatus.UNKNOWN]: {
            label: 'Unknown',
            value: 0,
            color: getChartColorForTaskStatus(ETaskStatus.UNKNOWN),
        },
    };

    for (const status of taskStatuses) {
        const segment = statusesObj[status];
        if (segment) {
            segment.value++;
        } else {
            (statusesObj[ETaskStatus.UNKNOWN] as IDonutChartSegment).value++;
        }
    }

    return Object.values(statusesObj);
};
