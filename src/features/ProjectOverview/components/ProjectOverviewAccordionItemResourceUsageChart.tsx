import { projectQueries } from '@/hooks/projectQueries';
import { SkeletonText, Text } from '@chakra-ui/react';
import '@features/ProjectOverview/components/ProjectOverviewAccordionItemResourceUsageChart.styles.css';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import Plot from 'react-plotly.js';
import { useParams } from 'react-router-dom';

function ProjectOverviewAccordionItemResourceUsageChart() {
    const [chartState, setChartState] = useState<{
        data: Plotly.Data[];
        layout: Partial<Plotly.Layout>;
    }>();
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    const plotlyRef = useRef(null);

    useEffect(() => {
        if (!data?.stats?.resources) return;

        // let totalWalltime = 0;
        const resourceNames: string[] = [];
        const resourceWalltimesInHours: number[] = [];
        const resourceCounts: string[] = [];

        data.stats.resources.forEach((resource) => {
            if (resource.total_walltime === 0 || !resource?._id) return; // dont add resources if they have no walltime
            // totalWalltime += resource.total_walltime || 0;

            resourceNames.push(resource.name || '');
            resourceCounts.push(`${resource?.count || '0'} jobs`);
            resourceWalltimesInHours.push((resource.total_walltime || 0) / (3600 * 1000)); // convert to hours
        });

        setChartState({
            data: [
                {
                    x: resourceWalltimesInHours,
                    y: resourceNames,
                    text: resourceCounts,
                    hoverinfo: 'x+text',
                    type: 'bar',
                    orientation: 'h',
                },
            ],
            layout: {
                xaxis: { title: 'Total Walltime (hours)', type: 'log', showgrid: true },
                yaxis: {},
                barmode: 'relative',
                margin: {
                    t: 40,
                    pad: 10,
                    l: 220,
                },
                height: 18 * resourceNames.length + 150,
                font: {
                    size: 10,
                },
                autosize: true,
            },
        });
    }, [data?.stats.resources]);

    if (isError) {
        return (
            <Text mt="2" color="error">
                Something went wrong
            </Text>
        );
    }
    if (!chartState?.data || !chartState?.layout || isLoading) {
        return <SkeletonText noOfLines={6} my="8" />;
    }

    if ((data?.stats?.resources?.length || 0) === 0) {
        return (
            <Text mt="2" fontSize="sm" color="warning">
                No resources have been run yet
            </Text>
        );
    }

    return (
        <div>
            <Plot
                ref={plotlyRef}
                data={chartState?.data}
                layout={chartState?.layout}
                style={{ width: '100%', height: chartState.layout.height }}
                config={{ responsive: true }}
            />
        </div>
    );
}

export default ProjectOverviewAccordionItemResourceUsageChart;
