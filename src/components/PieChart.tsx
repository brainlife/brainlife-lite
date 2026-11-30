import { ApexOptions } from 'apexcharts';
import { useEffect, useState } from 'react';
import ReactApexChart from '@/components/ReactApexChart';

export interface IPieChartSegement {
    value: number;
    label: string;
    color: string; // hexcolor
}

const dataLabelFormatter: NonNullable<ApexOptions['dataLabels']>['formatter'] = (_val, opts) => {
    if (!opts?.w?.config?.series && !opts?.seriesIndex) return 0;
    return opts.w.config.series[opts.seriesIndex];
};

function PieChart({
    segments,
    height = '120px',
    width = '120px',
}: {
    segments: IPieChartSegement[];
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
                    type: 'pie',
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
        <div id="chart">
            <ReactApexChart
                options={chartState.options}
                series={chartState.series}
                type="pie"
                height={height}
                width={width}
            />
        </div>
    );
}

export default PieChart;
