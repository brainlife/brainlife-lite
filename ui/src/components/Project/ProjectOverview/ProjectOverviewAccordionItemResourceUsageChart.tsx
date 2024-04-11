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
                    data: [20.077, 7.126, 289.689, 1.227, 1535, 0.0067],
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
                    'Stampede2(skx) @ TACC/UT - Skylake',
                    'stampede2(knl) @ TACC/UT',
                    'Bridges2 @ PSC (RM-Shared)',
                    'slurm24',
                    'Lonestar6 @ TACC/UT',
                    'Frontera @ TACC/UT (normal queue)',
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
