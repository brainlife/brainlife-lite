import { userQueries } from '@/hooks/userQueries';
import { statusColors } from '@/themeMui';
import { Box, Button, Paper, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ReactNode, useMemo } from 'react';
import { summarizeProjects } from '../Hub.helpers';
import useDashboardProjects from '../hooks/useDashboardProjects';
import useDashboardPublications from '../hooks/useDashboardPublications';
import useDashboardRuns from '../hooks/useDashboardRuns';
import useDashboardWorkbook from '../hooks/useDashboardWorkbook';

function StatTile({
    label,
    value,
    detail,
    trend,
    color,
}: {
    label: string;
    value: ReactNode;
    detail: ReactNode;
    trend?: number[];
    color: string;
}) {
    return (
        <Paper elevation={0} sx={{ px: 2, pt: 1.5, pb: 1, minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography
                sx={{ fontSize: 'h1.fontSize', fontWeight: 400, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}
            >
                {value}
            </Typography>
            <Typography variant="data" color="text.secondary" noWrap component="div">
                {detail}
            </Typography>
            <Box sx={{ height: 28, mt: 0.5 }}>
                {trend && trend.length > 1 && (
                    <SparkLineChart data={trend} height={28} area curve="natural" color={color} />
                )}
            </Box>
        </Paper>
    );
}

function change(current: number, previous: number) {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
}

function greeting(now: Date) {
    const hour = now.getHours();
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

/** Greeting plus four totals: data, runs and compute in the last 30 days, publications. */
function CardStatTiles() {
    const { sub, projects, isLoading } = useDashboardProjects();
    const { last30, isLoading: runsLoading } = useDashboardRuns('recent');
    const { publications, isLoading: publicationsLoading } = useDashboardPublications();
    const totals = useMemo(() => summarizeProjects(projects), [projects]);
    const monthAgo = Date.now() - 30 * 86_400_000;
    const newPublications = publications.filter((p) => new Date(p.create_date ?? 0).valueOf() >= monthAgo).length;
    const runs = last30.finished + last30.failed;
    const runsChange = change(runs, last30.previousRuns);
    const hoursChange = change(last30.computeHours, last30.previousComputeHours);
    const { data: user } = useQuery(userQueries.detail(sub));
    const firstName = user?.fullname?.split(' ')[0];
    const workbook = useDashboardWorkbook();

    const tiles = [
        {
            label: 'Data in your projects',
            value: prettyBytes(totals.size),
            detail: `${totals.datasets.toLocaleString()} datasets · ${totals.subjects.toLocaleString()} subjects`,
            color: statusColors.running,
            loading: isLoading,
        },
        {
            label: 'Runs, last 30 days',
            value: runs.toLocaleString(),
            detail:
                last30.successRate === null
                    ? 'no runs ended'
                    : `${last30.successRate.toFixed(1)}% succeeded · ${last30.failed.toLocaleString()} failed${runsChange === null ? '' : ` · ${runsChange > 0 ? '+' : ''}${runsChange}%`}`,
            trend: last30.dailyRuns,
            color: statusColors.success,
            loading: runsLoading,
        },
        {
            label: 'Compute used, last 30 days',
            value: `${Math.round(last30.computeHours).toLocaleString()} h`,
            detail:
                hoursChange === null
                    ? 'no earlier runs to compare'
                    : `${hoursChange > 0 ? '+' : ''}${hoursChange}% vs previous 30 days`,
            trend: last30.dailyHours,
            color: statusColors.running,
            loading: runsLoading,
        },
        {
            label: 'Publications',
            value: publications.length.toLocaleString(),
            detail: newPublications ? `+${newPublications} this month` : 'authored, contributed or created',
            color: statusColors.running,
            loading: publicationsLoading,
        },
    ];

    return (
        <Stack spacing={1}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-end" spacing={2}>
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h5" color="primary.main">
                        {greeting(new Date())}
                        {firstName ? `, ${firstName}` : ''}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {totals.projects} projects · last 30 days compared with the 30 before
                    </Typography>
                </Box>
                <Tooltip title="One spreadsheet with a sheet for each panel">
                    <span>
                        <Button
                            size="small"
                            startIcon={<Download size={14} />}
                            disabled={!workbook.isReady}
                            onClick={workbook.download}
                            sx={{ textTransform: 'none', flexShrink: 0 }}
                        >
                            Download data
                        </Button>
                    </span>
                </Tooltip>
            </Stack>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, minmax(0, 1fr))' },
                    gap: 1,
                }}
            >
                {tiles.map(({ loading, ...tile }) =>
                    loading ? (
                        <Skeleton key={tile.label} variant="rounded" height={118} />
                    ) : (
                        <StatTile key={tile.label} {...tile} />
                    )
                )}
            </Box>
        </Stack>
    );
}

export default CardStatTiles;
