import StatTile from '@/ui/StatTile';
import { datatypeShares } from '@/domains/datatype/Datatype.helpers';
import useDashboardDatatypes from '@/features/Hub/hooks/useDashboardDatatypes';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import useDashboardRuns from '@/features/Hub/hooks/useDashboardRuns';
import type { IDashboardSummary } from '@/domains/dashboard/dashboardQueries';
import { statusColors } from '@/domains/task/Task.consts';
import { Box, Skeleton } from '@mui/material';
import { useMemo } from 'react';
import { computeTile, dataTile, derivativesTile, runsTile } from './ProjectStatTiles.helpers';

export default function ProjectStatTiles({
    userId,
    scope,
    summary,
    summaryLoading = false,
    summaryUnavailable = false,
    runsVisible,
}: {
    userId: string | undefined;
    scope: DashboardScope;
    summary: IDashboardSummary | null;
    summaryLoading?: boolean;
    summaryUnavailable?: boolean;
    runsVisible: boolean;
}) {
    const {
        last30,
        bidsAppRuns,
        isLoading: runsLoading,
        isError: runsError,
    } = useDashboardRuns('recent', userId, scope);
    const datatypes = useDashboardDatatypes(userId, scope);
    const shares = useMemo(
        () => datatypeShares(datatypes.totals, datatypes.nameOf),
        [datatypes.totals, datatypes.nameOf]
    );
    const runsAccess = { runsVisible, runsError };

    const tiles = [
        {
            label: 'Data in this project',
            ...dataTile(scope.project.stats?.datasets),
            breakdown: shares,
            color: statusColors.running,
            loading: false,
        },
        {
            label: 'Runs, last 30 days',
            ...runsTile(last30, bidsAppRuns, runsAccess),
            color: statusColors.success,
            loading: runsVisible && runsLoading,
        },
        {
            label: 'Compute used, last 30 days',
            ...computeTile(last30, runsAccess),
            color: statusColors.running,
            loading: runsVisible && runsLoading,
        },
        {
            label: 'Derivatives',
            ...derivativesTile(summary, summaryUnavailable),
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
