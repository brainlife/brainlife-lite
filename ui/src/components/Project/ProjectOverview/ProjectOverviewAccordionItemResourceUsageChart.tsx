import { ApexOptions } from 'apexcharts';
import { useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import './ProjectOverviewAccordionItemResourceUsageChart.styles.css';

function ProjectOverviewAccordionItemReesourceUsageChart() {
    const [chartState, setChartState] = useState<{
        series: ApexAxisChartSeries;
        options: ApexOptions | undefined;
    }>({
        series: [],
        options: {},
    });

    useState(() => {
        setChartState({
            series: [
                {
                    data: [20.077, 7.126, 289.689, 1.227],
                },
            ],
            options: {
                colors: ['#00C49F'],
                chart: {
                    type: 'bar',
                },
                plotOptions: {
                    bar: {
                        borderRadius: 4,
                        horizontal: true,
                    },
                },
                dataLabels: {
                    enabled: true,
                },
                tooltip: {
                    enabled: false,
                },
                xaxis: {
                    title: {
                        text: 'Walltime (hours)',
                        style: {
                            cssClass: 'label-color',
                        },
                    },
                    labels: {
                        style: {
                            cssClass: 'label-color',
                        },
                    },
                },
                labels: [
                    'Generate images of tensor',
                    'Convert assignments from structural connectivity to wmc datatype',
                    'Tractography quality check',
                    'Track Density Masks',
                ],
                yaxis: {
                    labels: {
                        style: {
                            cssClass: 'label-color',
                        },
                    },
                },
            },
        });
    }, []);

    return (
        <div id="chart">
            <ReactApexChart type="bar" height="250px" options={chartState.options} series={chartState.series} />
        </div>
    );
}

export default ProjectOverviewAccordionItemReesourceUsageChart;
