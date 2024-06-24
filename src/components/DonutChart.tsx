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

function DonutChart({
    segments,
    height = '120px',
    width = '120px',
}: {
    segments: IDonutChartSegment[];
    height?: string;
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
                dataLabels: {
                    formatter: dataLabelFormatter,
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
    }, [segments]);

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
