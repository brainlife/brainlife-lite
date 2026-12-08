import { ApexOptions } from 'apexcharts';
import { useMemo } from 'react';
import ReactApexChart from '@/components/ReactApexChart';

export interface IDonutChartSegment {
    value: number;
    label: string;
    color: string; // hexcolor
}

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
    const chart = useMemo<{
        series: ApexNonAxisChartSeries;
        options: ApexOptions;
    }>(() => {
        const segmentValues = segments.map((x) => x.value);
        const segementLabels = segments.map((x) => x.label);
        const segmentColors = segments.map((x) => x.color);

        return {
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
        };
    }, [fontSize, segments]);

    return (
        <ReactApexChart
            options={chart.options}
            series={chart.series}
            type="donut"
            height={height}
            width={width}
            style={{ zIndex: 999 }}
        />
    );
}

export default DonutChart;
