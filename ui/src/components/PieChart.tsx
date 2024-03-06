import { ApexOptions } from 'apexcharts';
import { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';

export interface IPieChartSegement {
    value: number;
    label: string;
    color: string; // hexcolor
}

const dataLabelFormatter = (_val: string | number | number[], opts?: any): string | number => {
    if (!opts?.w?.config?.series && !opts?.seriesIndex) return 0;
    return opts.w.config.series[opts.seriesIndex];
};

function PieChart({ segments }: { segments: IPieChartSegement[] }) {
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
        <div id="chart">
            <ReactApexChart
                options={chartState.options}
                series={chartState.series}
                type="donut"
                height="120px"
                width="120px"
            />
        </div>
    );
}

export default PieChart;
