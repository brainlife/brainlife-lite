import PageSection from '@/ui/Layout/PageSection';
import { statusColors } from '@/domains/task/Task.consts';
import { Box, Link, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardManagedResources from './useDashboardManagedResources';
import type { DashboardScope } from '@/domains/project/useDashboardProjects';
import CompactRows from '@/ui/CompactRows';

const SHOWN = 6;

/**
 * Resources the user owns or administers: health, recent jobs, and jobs run on them by everyone.
 * With `scope`, the resources that project can use instead. The default labels describe the Hub, so
 * callers that pass `scope` must also pass `title`, `subtitle` and `emptyText`.
 */
function CardMyResources({
    userId,
    scope,
    title = 'Resources you manage',
    subtitle = 'Owned or administered by you · jobs from all users · trend = recent jobs',
    emptyText = "You don't own or administer any resources.",
}: {
    userId: string | undefined;
    scope?: DashboardScope;
    title?: string;
    subtitle?: string;
    emptyText?: string;
}) {
    const { resources, isLoading } = useDashboardManagedResources(userId, scope);
    const numberCell = (key: string, value: number | undefined) => (
        <Box key={key} sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {(value ?? 0).toLocaleString()}
        </Box>
    );

    return (
        <PageSection
            title={title}
            action={
                scope ? undefined : (
                    <Link component={RouterLink} to="/resources?scope=mine" variant="body2" underline="hover">
                        Resources
                    </Link>
                )
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    {subtitle}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={160} />
                ) : resources.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 56px 52px"
                        header={['Resource', 'Trend', 'Jobs', 'Running']}
                        rows={resources.slice(0, SHOWN).map(({ resource, jobs, running, trend }) => {
                            const healthy = resource.status === 'ok';
                            return {
                                key: resource._id,
                                cells: [
                                    <Stack
                                        key="name"
                                        direction="row"
                                        alignItems="center"
                                        spacing={1}
                                        sx={{ minWidth: 0 }}
                                    >
                                        <Tooltip
                                            title={healthy ? 'Healthy' : `Status: ${resource.status ?? 'unknown'}`}
                                        >
                                            <Box
                                                sx={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: '50%',
                                                    flexShrink: 0,
                                                    bgcolor: healthy ? 'success.main' : 'error.main',
                                                }}
                                            />
                                        </Tooltip>
                                        <Link
                                            component={RouterLink}
                                            to={`/resources/${resource._id}`}
                                            underline="hover"
                                            variant="data"
                                            noWrap
                                        >
                                            {resource.name}
                                        </Link>
                                    </Stack>,
                                    trend.length > 1 ? (
                                        <SparkLineChart
                                            key="trend"
                                            data={trend}
                                            height={20}
                                            width={72}
                                            color={healthy ? statusColors.running : statusColors.failure}
                                            curve="natural"
                                        />
                                    ) : null,
                                    numberCell('jobs', jobs),
                                    numberCell('running', running),
                                ],
                            };
                        })}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardMyResources;
