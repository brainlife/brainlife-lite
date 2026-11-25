import PageSection from '@/components/Layout/PageSection';
import { appQueries } from '@/hooks/appQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Box, Link, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { timeAgo } from '../Hub.helpers';
import { useDashboardSheet } from '../hooks/useDashboardExport';
import useDashboardProjects from '../hooks/useDashboardProjects';
import useDashboardRuns from '../hooks/useDashboardRuns';
import CompactRows from './CompactRows';

const SHOWN = 8;

/** The runs that most recently finished or failed across the user's projects. */
function CardLatestRuns() {
    const { projects } = useDashboardProjects();
    const { latest, isLoading } = useDashboardRuns('recent');
    const { data: resourceData } = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(latest.map((run) => run.service))], [latest]);
    const { data: apps = [] } = useQuery(appQueries.byGithubServices.services(services));
    const projectByGroup = useMemo(() => new Map(projects.map((project) => [project.group_id, project])), [projects]);
    const appName = (service: string) => apps.find((app) => app.github === service)?.name ?? service.split('/').pop();
    const resourceName = (id: string | undefined) =>
        resourceData?.resources.find((resource) => resource._id === id)?.name ?? '';

    useDashboardSheet('Latest runs', ['status', 'app', 'service', 'project', 'resource', 'ended'], () =>
        latest.map((run) => [
            run.status,
            appName(run.service),
            run.service,
            run.groupId === undefined ? '' : projectByGroup.get(run.groupId)?.name,
            resourceName(run.resourceId),
            run.ended,
        ])
    );

    return (
        <PageSection title="Latest runs">
            <Stack spacing={1}>
                <Typography variant="caption" color="text.secondary">
                    Runs that finished or failed most recently in your projects
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={180} />
                ) : latest.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        No runs ended in the last 60 days.
                    </Typography>
                ) : (
                    <CompactRows
                        columns="minmax(0, 1.2fr) minmax(0, 1fr) 88px"
                        header={['App', 'Project', 'Ended']}
                        rows={latest.slice(0, SHOWN).map((run) => {
                            const project = run.groupId === undefined ? undefined : projectByGroup.get(run.groupId);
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
                                            {appName(run.service)}
                                        </Typography>
                                    </Stack>,
                                    project ? (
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
