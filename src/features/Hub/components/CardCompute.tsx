import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { resourceQueries } from '@/hooks/resourceQueries';
import { statusColors } from '@/themeMui';
import { Box, Link, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { summarizeComputeByResource } from '../Hub.helpers';
import useDashboardProjects from '../hooks/useDashboardProjects';
import CompactRows from './CompactRows';

const SHOWN = 6;

/** Hours per resource across the user's projects, with each resource's health and recent job trend. */
function CardCompute() {
    const { projects, isLoading } = useDashboardProjects();
    const { data: resourceData } = useQuery(resourceQueries.list());
    const totals = useMemo(() => summarizeComputeByResource(projects), [projects]);
    const resourcesById = useMemo(
        () => new Map((resourceData?.resources ?? []).map((resource) => [resource._id, resource])),
        [resourceData]
    );

    return (
        <PageSection
            title="Compute by resource"
            action={
                <Stack direction="row" alignItems="center" spacing={0.5}>
                    <CsvDownloadButton
                        filename="brainlife-compute-by-resource.csv"
                        header={['resource', 'resource_id', 'hours_all_time', 'runs', 'status', 'last_ok']}
                        disabled={isLoading || totals.length === 0}
                        getRows={() =>
                            totals.map((t) => {
                                const resource = resourcesById.get(t.resourceId);
                                return [
                                    t.name,
                                    t.resourceId,
                                    Math.round(t.hours * 10) / 10,
                                    t.runs,
                                    resource?.status ?? '',
                                    resource?.lastok_date ?? '',
                                ];
                            })
                        }
                    />
                    <Link component={RouterLink} to="/resources?scope=mine" variant="body2" underline="hover">
                        Resources
                    </Link>
                </Stack>
            }
        >
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    Hours used by your projects (all time) · trend = recent jobs
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={160} />
                ) : totals.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        Your projects have not run anything yet.
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1fr) 72px 64px"
                        header={['Resource', 'Trend', 'Hours']}
                        rows={totals.slice(0, SHOWN).map((total) => {
                            const resource = resourcesById.get(total.resourceId);
                            const healthy = resource?.status === 'ok';
                            const trend = (resource?.stats?.recent_job_counts ?? []).map(([, count]) => count);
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
