import PageSection from '@/ui/Layout/PageSection';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import type { IResource } from '@/domains/resource/Resource.model';
import { statusColors } from '@/domains/task/Task.consts';
import { Alert, Skeleton, Typography } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import { useQuery } from '@tanstack/react-query';
import { hasAnyUsage, toUsageSamples, type ResourceUsageSample } from './ResourceUsage.helpers';

const CHART_HEIGHT = 260;

const formatTickDate = (date: Date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const formatFullDate = (date: Date) =>
    date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function UsageLineChart({ samples }: { samples: ResourceUsageSample[] }) {
    return (
        <LineChart
            height={CHART_HEIGHT}
            margin={{ left: 8, right: 32, top: 16, bottom: 8 }}
            xAxis={[
                {
                    scaleType: 'time',
                    data: samples.map((sample) => sample.date),
                    label: 'Date',
                    valueFormatter: (date: Date, context) =>
                        context.location === 'tick' ? formatTickDate(date) : formatFullDate(date),
                },
            ]}
            yAxis={[{ min: 0, label: 'Running jobs', width: 56 }]}
            series={[
                {
                    id: 'running',
                    label: 'Running jobs (3-hour average)',
                    data: samples.map((sample) => sample.runningJobs),
                    area: true,
                    showMark: false,
                    curve: 'monotoneX',
                    color: statusColors.running,
                    valueFormatter: (value) => (value === null ? '' : value.toFixed(1)),
                },
            ]}
            hideLegend
            skipAnimation
            grid={{ horizontal: true }}
            sx={{ '& .MuiAreaElement-root': { fillOpacity: 0.2 } }}
            aria-label="Running jobs on this resource over the last 30 days"
        />
    );
}

function UsageBody({ resource }: { resource: IResource }) {
    const isAwsBatch = resource.resource_type === 'aws_batch';
    const { data, isLoading, isError } = useQuery({
        ...resourceQueries.usage.byResourceId(resource._id),
        enabled: !!resource._id && !isAwsBatch,
    });

    if (isAwsBatch) {
        return (
            <Alert severity="info">
                Execution counts are not recorded for AWS Batch resources. See the Overview tab for live queue capacity.
            </Alert>
        );
    }
    if (isLoading) return <Skeleton variant="rounded" height={CHART_HEIGHT} />;
    if (isError) {
        return (
            <Typography variant="body2" color="text.secondary">
                Could not load usage for this resource. Please try again later.
            </Typography>
        );
    }

    const samples = toUsageSamples(data ?? []);
    if (!hasAnyUsage(samples)) {
        return (
            <Typography variant="body2" color="text.secondary">
                No jobs have run on this resource in the last 30 days.
            </Typography>
        );
    }
    return <UsageLineChart samples={samples} />;
}

/** Execution counts over the last 30 days, the chart the classic resource page shows. */
function ResourceUsageChart({ resource }: { resource: IResource }) {
    return (
        <PageSection
            title="Execution counts"
            description="Jobs running on this resource, averaged over 3-hour windows, for the last 30 days."
        >
            <UsageBody resource={resource} />
        </PageSection>
    );
}

export default ResourceUsageChart;
