import PageSection from '@/components/Layout/PageSection';
import { isResourceOwner } from '@/features/Resources/ResourcesPage.helpers';
import { resourceQueries } from '@/hooks/resourceQueries';
import { statusColors } from '@/themeMui';
import { Box, Link, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ownedResources } from '../Hub.helpers';
import { useDashboardSheet } from '../hooks/useDashboardExport';
import useDashboardProjects from '../hooks/useDashboardProjects';
import CompactRows from './CompactRows';

const SHOWN = 6;

/** Resources the user owns or administers: health, recent jobs, and jobs run on them by everyone. */
function CardMyResources() {
    const { sub } = useDashboardProjects();
    const { data, isLoading } = useQuery(resourceQueries.list());
    const resources = useMemo(() => ownedResources(data?.resources ?? [], sub), [data, sub]);
    const numberCell = (key: string, value: number | undefined) => (
        <Box key={key} sx={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
            {(value ?? 0).toLocaleString()}
        </Box>
    );

    useDashboardSheet(
        'Resources you manage',
        ['resource', 'resource_id', 'role', 'status', 'last_ok', 'jobs_finished', 'jobs_failed', 'jobs_running'],
        () =>
            resources.map((resource) => [
                resource.name,
                resource._id,
                isResourceOwner(resource, sub) ? 'owner' : 'admin',
                resource.status,
                resource.lastok_date,
                resource.stats?.total?.finished,
                resource.stats?.total?.failed,
                resource.stats?.total?.running,
            ])
    );

    return (
        <PageSection
            title="Resources you manage"
            action={
                <Link component={RouterLink} to="/resources?scope=mine" variant="body2" underline="hover">
                    Resources
                </Link>
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    Owned or administered by you · jobs from all users · trend = recent jobs
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={160} />
                ) : resources.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        You don&apos;t own or administer any resources.
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 56px 52px"
                        header={['Resource', 'Trend', 'Jobs', 'Running']}
                        rows={resources.slice(0, SHOWN).map((resource) => {
                            const healthy = resource.status === 'ok';
                            const trend = (resource.stats?.recent_job_counts ?? []).map(([, count]) => count);
                            const total = resource.stats?.total;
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
                                    numberCell('jobs', (total?.finished ?? 0) + (total?.failed ?? 0)),
                                    numberCell('running', total?.running),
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
