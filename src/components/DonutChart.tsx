import { getChartColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { ApexOptions } from 'apexcharts';
import { useEffect, useState } from 'react';
import ReactApexChart from '@/components/ReactApexChart';

export interface IDonutChartSegment {
    value: number;
    label: string;
    color: string; // hexcolor
}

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

function DonutChart({
    segments,
    height,
    width,
    fontSize = '12px',
}: {
    segments: IDonutChartSegment[];
    height?: string;
    fontSize?: string;
    width?: string;
}) {
    const [chartState, setChartState] = useState<{
        series: ApexNonAxisChartSeries;
        options: ApexOptions | undefined;
    }>({
        series: [],
        options: {},
    });

    useEffect(() => {
        const segmentValues = segments.map((x) => x.value);
        const segementLabels = segments.map((x) => x.label);
        const segmentColors = segments.map((x) => x.color);

        setChartState({
            series: segmentValues,
            options: {
                labels: segementLabels,
                colors: segmentColors,
                tooltip: {
                    style: {
                        fontSize: fontSize,
                    },
                },
                dataLabels: {
                    enabled: false,
                },
                chart: {
                    type: 'donut',
                    parentHeightOffset: 0,
                    sparkline: {
                        enabled: true,
                    },
                    toolbar: {
                        show: false,
                    },
                },
                plotOptions: {
                    pie: {
                        expandOnClick: false,
                        offsetX: 0,
                        offsetY: 0,
                        donut: {
                            size: '80%',
                        },
                    },
                },
                legend: {
                    show: false,
                },
                grid: {
                    padding: {
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                    },
                },
            },
        });
    }, [fontSize, segments]);

    return (
        <ReactApexChart
            options={chartState.options}
            series={chartState.series}
            type="donut"
            height={height}
            width={width}
            style={{ zIndex: 999 }}
        />
    );
}

export default DonutChart;
