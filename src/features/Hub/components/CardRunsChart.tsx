import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { statusColors } from '@/themeMui';
import { Skeleton, Stack, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import useDashboardRuns from '../hooks/useDashboardRuns';

function monthLabel(month: string) {
    const [year, monthIndex] = month.split('-').map(Number);
    return new Date(Date.UTC(year, monthIndex - 1, 1)).toLocaleDateString(undefined, {
        month: 'short',
        timeZone: 'UTC',
    });
}

/** Finished / failed runs per month across the user's projects for the last 12 months. */
function CardRunsChart() {
    const { months, isLoading, isError, isCapped } = useDashboardRuns('year');

    return (
        <PageSection
            title="Runs per month"
            action={
                <CsvDownloadButton
                    filename="brainlife-runs-per-month.csv"
                    header={['month', 'finished', 'failed', 'running_now']}
                    disabled={isLoading}
                    getRows={() => months.map((m) => [m.month, m.finished, m.failed, m.running])}
                />
            }
        >
            <Stack spacing={0.5}>
                <Typography variant="caption" color="text.secondary">
                    All your projects · last 12 months{isCapped ? ' · older months may be incomplete' : ''}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={220} />
                ) : isError ? (
                    <Typography variant="data" color="text.secondary">
                        Could not load runs. Please try again later.
                    </Typography>
                ) : (
                    <BarChart
                        height={230}
                        margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
                        xAxis={[{ data: months.map((m) => monthLabel(m.month)), scaleType: 'band' }]}
                        yAxis={[{ width: 44 }]}
                        series={[
                            {
                                data: months.map((m) => m.finished),
                                label: 'Finished',
                                stack: 'runs',
                                color: statusColors.success,
                            },
                            {
                                data: months.map((m) => m.failed),
                                label: 'Failed',
                                stack: 'runs',
                                color: statusColors.failure,
                            },
                            {
                                data: months.map((m) => m.running),
                                label: 'Running now',
                                stack: 'runs',
                                color: statusColors.running,
                            },
                        ]}
                        slotProps={{ legend: { position: { vertical: 'top', horizontal: 'end' } } }}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardRunsChart;
