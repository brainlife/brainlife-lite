import { useAuth } from '@/contexts/AuthContext';
import { computeTileDetail, runsTileDetail } from '@/features/Hub/components/CardStatTiles.helpers';
import StatTile from '@/features/Hub/components/StatTile';
import { datatypeShares, timeAgo } from '@/features/Hub/Hub.helpers';
import useDashboardDatatypes from '@/features/Hub/hooks/useDashboardDatatypes';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import useDashboardRuns from '@/features/Hub/hooks/useDashboardRuns';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import { statusColors } from '@/themeMui';
import { Box, Skeleton } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';

/**
 * The Hub's four totals for one project: its data, its runs and compute in the last 30 days (with trends), and its
 * derivatives from the dashboard summary (null when the dashboard has not been built, or while `summaryLoading`).
 */
export default function ProjectStatTiles({
    scope,
    summary,
    summaryLoading = false,
}: {
    scope: DashboardScope;
    summary: IDashboardSummary | null;
    summaryLoading?: boolean;
}) {
    const datasets = scope.project.stats?.datasets;
    const { last30, isLoading: runsLoading, isError: runsError } = useDashboardRuns('recent', scope);
    const datatypes = useDashboardDatatypes(scope);
    const shares = useMemo(
        () => datatypeShares(datatypes.totals, datatypes.nameOf),
        [datatypes.totals, datatypes.nameOf]
    );
    const runs = last30.finished + last30.failed;
    const { auth } = useAuth();
    // signed out, amaretti is not asked (useDashboardRuns): say so instead of showing zero runs
    const signedOut = !auth?.payload?.sub;
    const runsUnavailable =
        runsError || signedOut ? { value: '—', detail: 'runs are not available to you', trend: undefined } : null;

    const tiles = [
        {
            label: 'Data in this project',
            value: prettyBytes(datasets?.size ?? 0),
            detail: `${(datasets?.count ?? 0).toLocaleString()} datasets · ${(datasets?.subject_count ?? 0).toLocaleString()} subjects`,
            breakdown: shares,
            color: statusColors.running,
            loading: false,
        },
        {
            label: 'Runs, last 30 days',
            value: runs.toLocaleString(),
            detail: runs === 0 ? 'no runs in this project' : runsTileDetail(last30),
            trend: last30.dailyRuns,
            color: statusColors.success,
            loading: runsLoading,
            ...runsUnavailable,
        },
        {
            label: 'Compute used, last 30 days',
            value: `${Math.round(last30.computeHours).toLocaleString()} h`,
            detail: computeTileDetail(last30),
            trend: last30.dailyHours,
            color: statusColors.running,
            loading: runsLoading,
            ...runsUnavailable,
        },
        {
            label: 'Derivatives',
            value: summary ? summary.datatypes.length.toLocaleString() : '—',
            detail: summary ? `types · updated ${timeAgo(summary.updated)}` : 'dashboard not built yet',
            extra: summary?.hasSessions ? `${summary.sessions.length.toLocaleString()} sessions` : undefined,
            color: statusColors.running,
            loading: summaryLoading,
        },
    ];

    return (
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
    );
}
