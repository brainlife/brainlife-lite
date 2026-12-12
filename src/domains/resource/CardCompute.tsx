import PageSection from '@/ui/Layout/PageSection';
import { statusColors } from '@/domains/task/Task.consts';
import { Box, Link, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { Link as RouterLink } from 'react-router-dom';
import type { DashboardScope } from '@/domains/project/useDashboardProjects';
import useDashboardResources from './useDashboardResources';
import CompactRows from '@/ui/CompactRows';

const SHOWN = 6;

/**
 * Hours per resource across the user's projects, or one project with `scope`,
 * with each resource's health and recent job trend.
 */
function CardCompute({
    userId,
    scope,
    subtitle = 'Hours used by your projects (all time) · trend = recent jobs',
    emptyText = 'Your projects have not run anything yet.',
}: {
    userId: string | undefined;
    scope?: DashboardScope;
    subtitle?: string;
    emptyText?: string;
}) {
    const { totals, resourcesById, trends, isLoading } = useDashboardResources(userId, scope);

    return (
        <PageSection
            title="Compute by resource"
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
                ) : totals.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 64px"
                        header={['Resource', 'Trend', 'Hours']}
                        rows={totals.slice(0, SHOWN).map((total) => {
                            const resource = resourcesById.get(total.resourceId);
                            const healthy = resource?.status === 'ok';
                            const trend = trends.get(total.resourceId) ?? [];
                            return {
                                key: total.resourceId,
                                cells: [
                                    <Stack
                                        key="name"
                                        direction="row"
                                        alignItems="center"
                                        spacing={1}
                                        sx={{ minWidth: 0 }}
                                    >
                                        <Tooltip
                                            title={
                                                resource
                                                    ? healthy
                                                        ? 'Healthy'
                                                        : `Status: ${resource.status}`
                                                    : 'Unknown'
                                            }
                                        >
                                            <Box
                                                sx={{
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: '50%',
                                                    flexShrink: 0,
                                                    bgcolor: resource
                                                        ? healthy
                                                            ? 'success.main'
                                                            : 'error.main'
                                                        : 'text.disabled',
                                                }}
                                            />
                                        </Tooltip>
                                        <Link
                                            component={RouterLink}
                                            to={`/resources/${total.resourceId}`}
                                            underline="hover"
                                            variant="data"
                                            noWrap
                                        >
                                            {total.name}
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
                                    <Box key="hours" sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                                        {Math.round(total.hours).toLocaleString()}
                                    </Box>,
                                ],
                            };
                        })}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardCompute;
