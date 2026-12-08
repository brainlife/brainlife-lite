import PageSection from '@/components/Layout/PageSection';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { timeAgo } from '../Hub.helpers';
import useDashboardLatestRuns from '../hooks/useDashboardLatestRuns';
import type { DashboardScope } from '../hooks/useDashboardProjects';
import CompactRows from './CompactRows';

const SHOWN = 8;

/**
 * The runs that most recently finished or failed across the user's projects. With a `scope`, those of that project,
 * with the resource each ran on in place of the project column.
 */
function CardLatestRuns({
    scope,
    subtitle = 'Runs that finished or failed most recently in your projects',
    emptyText = 'No runs ended in the last 60 days.',
}: {
    scope?: DashboardScope;
    subtitle?: string;
    emptyText?: string;
}) {
    const { latest, isLoading } = useDashboardLatestRuns(scope);

    return (
        <PageSection title="Latest runs">
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    {subtitle}
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={180} />
                ) : latest.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1.2fr) minmax(0, 1fr) 88px"
                        header={['App', scope ? 'Resource' : 'Project', 'Ended']}
                        rows={latest.slice(0, SHOWN).map((run) => {
                            const { project } = run;
                            return {
                                key: run.id,
                                cells: [
                                    <Stack
                                        key="app"
                                        direction="row"
                                        alignItems="center"
                                        spacing={1}
                                        sx={{ minWidth: 0 }}
                                    >
                                        <Box
                                            aria-label={run.status}
                                            sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: '50%',
                                                flexShrink: 0,
                                                bgcolor: run.status === 'finished' ? 'success.main' : 'error.main',
                                            }}
                                        />
                                        <Typography variant="data" noWrap>
                                            {run.appName}
                                        </Typography>
                                    </Stack>,
                                    scope ? (
                                        <Typography key="resource" variant="data" noWrap sx={{ display: 'block' }}>
                                            {run.resourceName || '—'}
                                        </Typography>
                                    ) : project ? (
                                        <Link
                                            key="project"
                                            component={RouterLink}
                                            to={`/projects/${project._id}/processing/processes`}
                                            underline="hover"
                                            variant="data"
                                            noWrap
                                            sx={{ display: 'block' }}
                                        >
                                            {project.name}
                                        </Link>
                                    ) : null,
                                    <Typography
                                        key="ended"
                                        variant="data"
                                        color="text.secondary"
                                        noWrap
                                        sx={{ display: 'block', textAlign: 'right' }}
                                    >
                                        {timeAgo(run.ended)}
                                    </Typography>,
                                ],
                            };
                        })}
                    />
                )}
            </Stack>
        </PageSection>
    );
}

export default CardLatestRuns;
