import PageSection from '@/ui/Layout/PageSection';
import { IBatchQueueMetrics, resourceQueries } from '@/domains/resource/resourceQueries';
import { Box, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import {
    activeJobCount,
    hasLiveCounts,
    QUEUE_STATUSES,
    queueBarWidths,
    successRatePercent,
} from './ResourceQueueMetrics.helpers';

function MetricTile({ value, label }: { value: string | number; label: string }) {
    return (
        <Paper variant="outlined" sx={{ px: 2, py: 1, minWidth: 96, textAlign: 'center' }}>
            <Typography variant="h6" component="p">
                {value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
        </Paper>
    );
}

function QueueBreakdown({
    queueMetrics,
    unavailableText,
}: {
    queueMetrics: IBatchQueueMetrics;
    unavailableText: string;
}) {
    if (!hasLiveCounts(queueMetrics)) {
        return (
            <Typography variant="body2" color="warning.main">
                {unavailableText}
            </Typography>
        );
    }
    const barWidths = queueBarWidths(queueMetrics);
    return (
        <Stack spacing={0.75}>
            {QUEUE_STATUSES.map(({ status, label }) => (
                <Stack key={status} direction="row" spacing={1.5} alignItems="center">
                    <Typography variant="body2" color="text.secondary" sx={{ width: 80, textAlign: 'right' }}>
                        {label}
                    </Typography>
                    <LinearProgress
                        variant="determinate"
                        value={barWidths[status]}
                        aria-label={`${label} jobs in ${queueMetrics.queue}`}
                        sx={{ flex: 1, height: 8, borderRadius: 1 }}
                    />
                    <Typography variant="body2" sx={{ width: 32, textAlign: 'right' }}>
                        {queueMetrics.counts[status]}
                    </Typography>
                </Stack>
            ))}
        </Stack>
    );
}

// Live queue depth and 24h outcomes of an AWS Batch resource, the classic resource page's Queue Metrics tab
// (components/awsbatchmetrics.vue). Polls every 30 seconds. Hidden from users the API does not let see it.
function ResourceQueueMetrics({ resourceId }: { resourceId: string }) {
    const { data: metrics, error, isPending, dataUpdatedAt } = useQuery(resourceQueries.batchMetrics(resourceId));

    if (isAxiosError(error) && (error.response?.status === 403 || error.response?.status === 401)) return null;

    let body;
    if (metrics) {
        const activeJobs = activeJobCount(metrics);
        const successRate = successRatePercent(metrics.counts.SUCCEEDED_24H, metrics.counts.FAILED_24H);
        body = (
            <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
                    <MetricTile value={activeJobs ?? 'Unavailable'} label="Active" />
                    <MetricTile value={metrics.counts.SUCCEEDED_24H ?? 0} label="Succeeded 24h" />
                    <MetricTile value={metrics.counts.FAILED_24H ?? 0} label="Failed 24h" />
                    {successRate !== null && <MetricTile value={`${successRate}%`} label="Success rate" />}
                </Stack>
                <QueueBreakdown
                    queueMetrics={metrics}
                    unavailableText="Live queue metrics are unavailable. Completed-job totals are still shown."
                />
                {metrics.validation && (
                    <Box>
                        <Typography variant="body2">Validation queue</Typography>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            component="p"
                            sx={{ mb: 1, overflowWrap: 'anywhere' }}
                        >
                            {metrics.validation.queue}
                        </Typography>
                        <QueueBreakdown
                            queueMetrics={metrics.validation}
                            unavailableText="Live validation metrics are unavailable."
                        />
                    </Box>
                )}
                <Typography variant="caption" color="text.secondary">
                    Queue: <b>{metrics.queue}</b> • Region: {metrics.region} • Updated{' '}
                    {new Date(dataUpdatedAt).toLocaleTimeString()}
                </Typography>
            </Stack>
        );
    } else if (error) {
        const message =
            isAxiosError<{ message?: string }>(error) && error.response?.data?.message
                ? error.response.data.message
                : 'Failed to load metrics';
        body = (
            <Typography variant="body2" color="error">
                {message}
            </Typography>
        );
    } else if (isPending) {
        body = (
            <Typography variant="body2" color="text.secondary">
                Loading queue metrics…
            </Typography>
        );
    }

    return <PageSection title="Queue metrics">{body}</PageSection>;
}

export default ResourceQueueMetrics;
