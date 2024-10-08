import { ETaskStatus } from '@/models/Instance.model';
import { ApexOptions } from 'apexcharts';
import { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';

export interface IDonutChartSegment {
    value: number;
    label: string;
    color: string; // hexcolor
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dataLabelFormatter = (_val: string | number | number[], opts?: any): string | number => {
    if (!opts?.w?.config?.series && !opts?.seriesIndex) return 0;
    return opts.w.config.series[opts.seriesIndex];
};

export const buildStatusSegements = (taskStatuses: ETaskStatus[]) => {
    const statusesObj: {
        [key in ETaskStatus]?: IDonutChartSegment;
    } = {
        [ETaskStatus.REQUESTED]: {
            label: 'Requested',
            value: 0,
            color: '#50bfff',
        },
        [ETaskStatus.RUNNING]: {
            label: 'Running',
            value: 0,
            color: '#007bff',
        },
        [ETaskStatus.WAITING]: {
            label: 'Waiting',
            value: 0,
            color: 'lightgray',
        },
        [ETaskStatus.FAILED]: {
            label: 'Failed',
            value: 0,
            color: '#dc3545',
        },
        [ETaskStatus.FINISHED]: {
            label: 'Finished',
            value: 0,
            color: '#28a745',
        },
        [ETaskStatus.STOP_REQUESTED]: {
            label: 'Stop Requested',
            value: 0,
            color: 'lightgray',
        },
        [ETaskStatus.STOPPED]: {
            label: 'Stopped',
            value: 0,
            color: 'gray',
        },
        [ETaskStatus.UNKNOWN]: {
            label: 'Unknown',
            value: 0,
            color: '#c2c2c2',
        },
    };

    for (const status of taskStatuses) {
        if (statusesObj[status]) {
            statusesObj[status].value++;
        } else {
            (statusesObj[ETaskStatus.UNKNOWN] as IDonutChartSegment).value++;
        }
    }

    return Object.values(statusesObj);
};

function DonutChart({
    segments,
    height = '120px',
    width = '120px',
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
                    formatter: dataLabelFormatter,
                    style: {
                        fontSize: fontSize,
                    },
                },
                chart: {
                    type: 'donut',
                },
                legend: {
                    show: false,
                },
                responsive: [
                    {
                        breakpoint: 480,
                    },
                ],
            },
        });
    }, [fontSize, segments]);

    return (
        <div id="chart" style={{ zIndex: 999 }}>
            <ReactApexChart
                options={chartState.options}
                series={chartState.series}
                type="donut"
                height={height}
                width={width}
            />
        </div>
    );
}

export default DonutChart;
