import PageSection from '@/ui/Layout/PageSection';
import { statusColors } from '@/domains/task/Task.consts';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardApps, { APPS_WITH_USAGE } from './useDashboardApps';
import type { DashboardScope } from '@/domains/project/useDashboardProjects';
import CompactRows from '@/ui/CompactRows';

const SHOWN = APPS_WITH_USAGE;

/**
 * Apps the user maintains: runs per month over the last year (all users), users and success rate.
 * With `scope`, the apps run in that project instead. The default labels describe the Hub, so callers
 * that pass `scope` must also pass `title`, `subtitle` and `emptyText`.
 */
function CardMyApps({
    userId,
    scope,
    title = 'Apps you maintain',
    subtitle = 'Runs per month (all users) · users · success rate',
    emptyText = "You don't maintain any apps.",
}: {
    userId: string | undefined;
    scope?: DashboardScope;
    title?: string;
    subtitle?: string;
    emptyText?: string;
}) {
    const { rows, isLoading } = useDashboardApps(userId, scope);
    const numberCell = (key: string, value: string) => (
        <Box key={key} sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {value}
        </Box>
    );

    return (
        <PageSection
            title={title}
            action={
                scope ? undefined : (
                    <Link component={RouterLink} to="/apps?scope=mine" variant="body2" underline="hover">
                        My apps
                    </Link>
                )
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    {subtitle}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={140} />
                ) : rows.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 48px 40px"
                        header={['App', '12 months', scope ? 'Runs' : 'Users', 'OK']}
                        rows={rows.slice(0, SHOWN).map((row) => ({
                            key: row.key,
                            cells: [
                                row.appId ? (
                                    <Link
                                        key="name"
                                        component={RouterLink}
                                        to={`/apps/${row.appId}`}
                                        underline="hover"
                                        variant="data"
                                        noWrap
                                        sx={{ display: 'block' }}
                                    >
                                        {row.name}
                                    </Link>
                                ) : (
                                    <Typography key="name" variant="data" noWrap sx={{ display: 'block' }}>
                                        {row.name}
                                    </Typography>
                                ),
                                row.months.length > 1 ? (
                                    <SparkLineChart
                                        key="runs"
                                        plotType="bar"
                                        data={row.months}
                                        height={20}
                                        width={72}
                                        color={statusColors.running}
                                    />
                                ) : (
                                    <Typography key="runs" variant="caption" color="text.disabled">
                                        —
                                    </Typography>
                                ),
                                numberCell('count', row.count?.toLocaleString() ?? '—'),
                                numberCell('ok', row.successRate != null ? `${Math.round(row.successRate)}%` : '—'),
                            ],
                        }))}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardMyApps;
