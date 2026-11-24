import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { appQueries } from '@/hooks/appQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { userQueries } from '@/hooks/userQueries';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { downResources, projectsWithUnacceptedAgreements, summarizeComputeByResource } from '../Hub.helpers';
import useDashboardProjects from '../hooks/useDashboardProjects';
import useDashboardRuns from '../hooks/useDashboardRuns';

type Severity = 'error' | 'warning' | 'info';
interface AttentionItem {
    key: string;
    severity: Severity;
    title: string;
    detail: string;
    action: string;
    to: string;
}

function timeAgo(date: string) {
    const hours = Math.round((Date.now() - new Date(date).valueOf()) / 3_600_000);
    if (hours < 1) return 'just now';
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
}

/** What the user can act on now: failed runs, data agreements to accept, resources that are down. */
function CardAttention() {
    const { sub, buckets, projects, isLoading: projectsLoading } = useDashboardProjects();
    const { failures, isLoading: runsLoading } = useDashboardRuns('recent');
    const { data: user } = useQuery(userQueries.detail(sub));
    const { data: resourceData } = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(failures.map((failure) => failure.service))], [failures]);
    const { data: apps = [] } = useQuery(appQueries.byGithubServices.services(services));

    const items = useMemo<AttentionItem[]>(() => {
        const projectByGroup = new Map(projects.map((project) => [project.group_id, project]));
        const appName = (service: string) =>
            apps.find((app) => app.github === service)?.name ?? service.split('/').pop();
        const failed = failures.map((failure) => {
            const project = failure.groupId === undefined ? undefined : projectByGroup.get(failure.groupId);
            return {
                key: `fail-${failure.service}-${failure.groupId}`,
                severity: 'error' as const,
                title: `${appName(failure.service)} failed ${failure.count} time${failure.count === 1 ? '' : 's'}`,
                detail: `${project?.name ?? 'Project'} · ${timeAgo(failure.lastFailed)}`,
                action: 'Open',
                to: project ? `/projects/${project._id}/processing/processes` : '/projects?scope=mine',
            };
        });
        const memberProjects = [...(buckets?.memberOf ?? []), ...(buckets?.guestOf ?? [])];
        const agreements = projectsWithUnacceptedAgreements(
            memberProjects,
            user?.profile?.private?.agreements ?? {}
        ).map((project) => ({
            key: `agreement-${project._id}`,
            severity: 'warning' as const,
            title: 'Data agreement not accepted',
            detail: `${project.name} · required to access its data`,
            action: 'Review',
            to: `/projects/${project._id}`,
        }));
        const usedIds = new Set(summarizeComputeByResource(projects).map((total) => total.resourceId));
        const down = downResources(resourceData?.resources ?? [], usedIds).map((resource) => ({
            key: `resource-${resource._id}`,
            severity: 'error' as const,
            title: `Resource ${resource.name} is ${resource.status ?? 'unavailable'}`,
            detail: resource.lastok_date ? `Last OK ${timeAgo(resource.lastok_date)}` : 'Used by your projects',
            action: 'Details',
            to: `/resources/${resource._id}`,
        }));
        return [...failed, ...agreements, ...down];
    }, [apps, buckets, failures, projects, resourceData, user]);

    const isLoading = projectsLoading || runsLoading;

    return (
        <PageSection
            title="Needs your attention"
            action={
                <CsvDownloadButton
                    filename="brainlife-needs-attention.csv"
                    header={['severity', 'item', 'detail', 'link']}
                    disabled={isLoading || items.length === 0}
                    getRows={() => items.map((item) => [item.severity, item.title, item.detail, item.to])}
                />
            }
        >
            <Stack spacing={0.5}>
                <Typography variant="caption" color="text.secondary" noWrap>
                    Failures, agreements and resources this week
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={220} />
                ) : items.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        Nothing needs your attention. No failed runs this week, no pending agreements, all your
                        resources are up.
                    </Typography>
                ) : (
                    <Stack
                        divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />}
                        sx={{ height: 230, overflowY: 'auto', pr: 0.5 }}
                    >
                        {items.map((item) => (
                            <Stack key={item.key} direction="row" spacing={1.5} alignItems="center" sx={{ py: 0.75 }}>
                                <Box
                                    sx={{
                                        width: 9,
                                        height: 9,
                                        borderRadius: '50%',
                                        flexShrink: 0,
                                        bgcolor: `${item.severity}.main`,
                                    }}
                                />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography variant="body2" noWrap>
                                        {item.title}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                                        {item.detail}
                                    </Typography>
                                </Box>
                                <Button
                                    size="small"
                                    variant={item.severity === 'warning' ? 'contained' : 'text'}
                                    color={item.severity === 'warning' ? 'warning' : 'primary'}
                                    component={RouterLink}
                                    to={item.to}
                                    sx={{
                                        textTransform: 'none',
                                        flexShrink: 0,
                                        bgcolor: item.severity === 'warning' ? undefined : 'action.hover',
                                    }}
                                >
                                    {item.action}
                                </Button>
                            </Stack>
                        ))}
                    </Stack>
                )}
            </Stack>
        </PageSection>
    );
}

export default CardAttention;
