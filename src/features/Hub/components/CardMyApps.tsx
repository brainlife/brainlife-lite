import PageSection from '@/components/Layout/PageSection';
import { statusColors } from '@/themeMui';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardApps, { APPS_WITH_USAGE } from '../hooks/useDashboardApps';
import type { DashboardScope } from '../hooks/useDashboardProjects';
import CompactRows from './CompactRows';

const SHOWN = APPS_WITH_USAGE;

/**
 * Apps the user maintains: runs per month over the last year (all users), users and success rate. With a `scope`,
 * the apps run in that project, with that project's run count in place of the user count.
 */
function CardMyApps({
    scope,
    title = 'Apps you maintain',
    subtitle = 'Runs per month (all users) · users · success rate',
    emptyText = "You don't maintain any apps.",
}: {
    scope?: DashboardScope;
    title?: string;
    subtitle?: string;
    emptyText?: string;
}) {
    const { apps, projectRuns, usageMonths, isLoading } = useDashboardApps(scope);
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
                ) : apps.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 48px 40px"
                        header={['App', '12 months', projectRuns ? 'Runs' : 'Users', 'OK']}
                        rows={apps.slice(0, SHOWN).map((app, index) => {
                            const months = usageMonths[index] ?? [];
                            return {
                                key: app._id ?? app.name,
                                cells: [
                                    <Link
                                        key="name"
                                        component={RouterLink}
                                        to={`/apps/${app._id}`}
                                        underline="hover"
                                        variant="data"
                                        noWrap
                                        sx={{ display: 'block' }}
                                    >
                                        {app.name}
                                    </Link>,
                                    months.length > 1 ? (
                                        <SparkLineChart
                                            key="runs"
                                            plotType="bar"
                                            data={months.map((month) => month.runs)}
                                            height={20}
                                            width={72}
                                            color={statusColors.running}
                                        />
                                    ) : (
                                        <Typography key="runs" variant="caption" color="text.disabled">
                                            —
                                        </Typography>
                                    ),
                                    projectRuns
                                        ? numberCell('runs', projectRuns[index].toLocaleString())
                                        : numberCell('users', app.stats?.users?.toLocaleString() ?? '—'),
                                    numberCell(
                                        'ok',
                                        app.stats?.success_rate != null ? `${Math.round(app.stats.success_rate)}%` : '—'
                                    ),
                                ],
                            };
                        })}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardMyApps;
