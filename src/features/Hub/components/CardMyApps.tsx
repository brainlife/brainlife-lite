import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { fillMonthlyUsage } from '@/features/Apps/AppPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { statusColors } from '@/themeMui';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { useQueries, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardProjects from '../hooks/useDashboardProjects';
import CompactRows from './CompactRows';

const SHOWN = 5;

function twelveMonthsAgo(now: Date) {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)).toISOString();
}

/** Apps the user maintains: runs per month over the last year (all users), users and success rate. */
function CardMyApps() {
    const { sub } = useDashboardProjects();
    const { data, isLoading } = useQuery(appQueries.byUserId(sub));
    const apps = (data?.apps ?? []).filter((app) => !app.removed);
    const usage = useQueries({ queries: apps.slice(0, SHOWN).map((app) => appQueries.usage(app.github)) });
    const since = twelveMonthsAgo(new Date());
    const monthsFor = (index: number) =>
        usage[index]?.data ? fillMonthlyUsage(usage[index].data ?? [], since, new Date()).slice(-12) : [];
    const numberCell = (key: string, value: string) => (
        <Box key={key} sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {value}
        </Box>
    );

    return (
        <PageSection
            title="Apps you maintain"
            action={
                <Stack direction="row" alignItems="center" spacing={0.5}>
                    <CsvDownloadButton
                        filename="brainlife-my-apps.csv"
                        header={['app', 'github', 'users', 'success_rate', 'runs_last_12_months']}
                        disabled={isLoading || apps.length === 0}
                        getRows={() =>
                            apps.map((app, index) => [
                                app.name,
                                app.github,
                                app.stats?.users,
                                app.stats?.success_rate,
                                index < SHOWN ? monthsFor(index).reduce((sum, month) => sum + month.runs, 0) : '',
                            ])
                        }
                    />
                    <Link component={RouterLink} to="/apps?scope=mine" variant="body2" underline="hover">
                        My apps
                    </Link>
                </Stack>
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    Runs per month (all users) · users · success rate
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={140} />
                ) : apps.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        You don&apos;t maintain any apps.
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 48px 40px"
                        header={['App', '12 months', 'Users', 'OK']}
                        rows={apps.slice(0, SHOWN).map((app, index) => {
                            const months = monthsFor(index);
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
                                    numberCell('users', app.stats?.users?.toLocaleString() ?? '—'),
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
