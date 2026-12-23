import { userQueries } from '@/domains/user/userQueries';
import { statusColors } from '@/domains/task/Task.consts';
import { Box, Button, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { PropsWithChildren, useMemo } from 'react';
import { summarizeProjects } from '../Hub.helpers';
import { datatypeShares } from '@/domains/datatype/datatypeSummary';
import useDashboardDatatypes from '@/domains/datatype/useDashboardDatatypes';
import useDashboardProjects from '@/domains/project/useDashboardProjects';
import useDashboardPublications from '../hooks/useDashboardPublications';
import useDashboardRuns from '@/domains/task/useDashboardRuns';
import useDashboardWorkbook from '../hooks/useDashboardWorkbook';
import { computeTileDetail, runsTileDetail } from '@/domains/task/TaskRuns.helpers';
import StatTile from '@/ui/StatTile';

function greeting(now: Date) {
    const hour = now.getHours();
    if (hour < 12) return 'Good morning';
    return hour < 18 ? 'Good afternoon' : 'Good evening';
}

/** Greeting, then `children` (the SKAI bar), then four totals: data, runs and compute in the last 30 days, publications. */
function CardStatTiles({ userId, children }: PropsWithChildren<{ userId: string | undefined }>) {
    const { sub, projects, isLoading } = useDashboardProjects(userId);
    const { last30, bidsAppRuns, isLoading: runsLoading } = useDashboardRuns('recent', userId);
    const { publications, isLoading: publicationsLoading } = useDashboardPublications(userId);
    const totals = useMemo(() => summarizeProjects(projects), [projects]);
    const monthAgo = Date.now() - 30 * 86_400_000;
    const newPublications = publications.filter((p) => new Date(p.create_date ?? 0).valueOf() >= monthAgo).length;
    const runs = last30.finished + last30.failed;
    const { data: user } = useQuery(userQueries.detail(sub));
    const datatypes = useDashboardDatatypes(userId);
    // share of the size by datatype: the largest six, the rest as one part
    const shares = useMemo(
        () => datatypeShares(datatypes.totals, datatypes.nameOf),
        [datatypes.totals, datatypes.nameOf]
    );
    const firstName = user?.fullname?.split(' ')[0];
    const workbook = useDashboardWorkbook(userId);

    const tiles = [
        {
            label: 'Data in your projects',
            value: prettyBytes(totals.size),
            detail: `${totals.datasets.toLocaleString()} datasets · ${totals.subjects.toLocaleString()} subjects`,
            breakdown: shares,
            color: statusColors.running,
            loading: isLoading,
        },
        {
            label: 'Runs, last 30 days',
            value: runs.toLocaleString(),
            detail: runsTileDetail(last30, bidsAppRuns),
            trend: last30.dailyRuns,
            color: statusColors.success,
            loading: runsLoading,
        },
        {
            label: 'Compute used, last 30 days',
            value: `${Math.round(last30.computeHours).toLocaleString()} h`,
            detail: computeTileDetail(last30),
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
                            onClick={() => void workbook.download()}
                            sx={{ textTransform: 'none', flexShrink: 0 }}
                        >
                            Download data
                        </Button>
                    </span>
                </Tooltip>
            </Stack>
            {children}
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
