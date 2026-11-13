import PageSection from '@/components/Layout/PageSection';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import InitialPrompt from '@/features/ProjectProcessing/components/InitialPrompt';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import SummaryNeedsAction from '@/features/ProjectProcessingSummary/components/SummaryNeedsAction';
import SummaryRecentUpdates from '@/features/ProjectProcessingSummary/components/SummaryRecentUpdates';
import SummaryResourcesInUse from '@/features/ProjectProcessingSummary/components/SummaryResourcesInUse';
import useProcessingSummaryNeedsAction from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import useProcessingSummaryResources from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryResources';
import useProcessingSummaryTaskStatuses from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryTaskStatuses';
import { instanceQueries } from '@/hooks/instanceQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import { ETaskStatus } from '@/models/Instance.model';
import { Alert, Box, Chip, CircularProgress, Grid, ListItemButton, Stack, Typography } from '@mui/material';

const summaryListItemSx = {
    px: 1,
    py: 0.75,
    gap: 1.25,
    borderRadius: 1,
    bgcolor: 'surfaceMuted',
    '&:hover': { bgcolor: 'surfaceMutedHover' },
} as const;
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Bot } from 'lucide-react';
import ProcessesListIcon from '@/components/ProcessesListIcon';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function ProjectProcessingSummary() {
    const { projectId } = useParams<{ projectId: string }>();
    const { goToPipeline, goToProcesses } = useProjectProcessingNavigation();
    const { data: project, isLoading: projectLoading } = useQuery(projectQueries.detail(projectId));
    const { resourcesInUse, isLoading: resourcesLoading } = useProcessingSummaryResources(project);
    const { needsActionItems, isLoading: needsActionLoading } = useProcessingSummaryNeedsAction(projectId);
    const {
        failedGroupsByApp,
        completedGroupsByApp,
        failedTasks,
        completedTasks,
        runningTasks,
        isLoading: statusTasksLoading,
    } = useProcessingSummaryTaskStatuses(project?.group_id);
    const { data: rules, isLoading: rulesLoading } = useQuery(ruleQueries.projects.id(projectId, true));
    const { data: hasInstance, isLoading: hasInstanceLoading } = useQuery(
        instanceQueries.project.hasOne(project?.group_id)
    );

    const activeRules = useMemo(() => {
        return (rules ?? []).filter((rule) => rule.active && !rule.removed);
    }, [rules]);

    const hasRules = useMemo(() => {
        return (rules ?? []).filter((rule) => !rule.removed);
    }, [rules]);

    const goToProcessesWithStatus = (filters: { status?: ETaskStatus; app?: string }) => {
        goToProcesses({ filters });
    };

    if (projectLoading || rulesLoading || statusTasksLoading || resourcesLoading || hasInstanceLoading) {
        return (
            <Box mt={2}>
                <CircularProgress />
            </Box>
        );
    }

    if (!hasInstance && !hasRules) {
        return <InitialPrompt />;
    }

    const hasNeedsActionItems = needsActionItems.length > 0;

    return (
        <Stack spacing={2} pb={4}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {!needsActionLoading && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 1 }}>
                        <Typography
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                            color={hasNeedsActionItems ? 'warning' : 'default'}
                        >
                            <AlertTriangle size={14} style={{ marginRight: '4px' }} />
                            Needs action: {needsActionItems.length}
                        </Typography>
                    </Box>
                )}
                <Chip
                    size="medium"
                    clickable
                    icon={<ProcessesListIcon size={14} />}
                    label={`Running: ${runningTasks.length}`}
                    color={runningTasks.length > 0 ? 'info' : 'default'}
                    onClick={() => goToProcessesWithStatus({ status: ETaskStatus.RUNNING })}
                />
                <Chip
                    size="medium"
                    clickable
                    icon={<ProcessesListIcon size={14} />}
                    color={failedTasks.length > 0 ? 'error' : 'default'}
                    label={`Failed: ${failedTasks.length}`}
                    onClick={() => goToProcessesWithStatus({ status: ETaskStatus.FAILED })}
                />
                <Chip
                    size="medium"
                    clickable
                    color={completedTasks.length > 0 ? 'success' : 'default'}
                    icon={<ProcessesListIcon size={14} />}
                    label={`Completed: ${completedTasks.length}`}
                    onClick={() => goToProcessesWithStatus({ status: ETaskStatus.FINISHED })}
                />
                <Chip
                    size="medium"
                    clickable
                    color={activeRules.length > 0 ? 'primary' : 'default'}
                    icon={<Bot size={14} />}
                    label={`Active automations: ${activeRules.length}`}
                    onClick={() => goToPipeline()}
                />
            </Box>

            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>
                        {needsActionLoading ? (
                            <PageSection
                                title="Needs Action"
                                description="Blockers preventing your automations from running on subject/sessions."
                            >
                                <Alert severity="info" icon={<CircularProgress size={18} color="inherit" />}>
                                    Fetching action items...
                                </Alert>
                            </PageSection>
                        ) : hasNeedsActionItems ? (
                            <PageSection
                                title="Needs Action"
                                description="Blockers preventing your automations from running on subject/sessions."
                            >
                                <SummaryNeedsAction items={needsActionItems} />
                            </PageSection>
                        ) : null}

                        <PageSection title="Failed" description="Processes filtered by app and failed status.">
                            <Stack spacing={1}>
                                {failedGroupsByApp.map((group) => (
                                    <ListItemButton
                                        key={`failed-${group.appName}`}
                                        sx={summaryListItemSx}
                                        onClick={() =>
                                            goToProcesses({
                                                filters: {
                                                    app: group.service,
                                                    status: ETaskStatus.FAILED,
                                                },
                                            })
                                        }
                                    >
                                        <AvatarBrainlife
                                            {...group.app}
                                            avatarProps={{
                                                sx: { width: 28, height: 28 },
                                                variant: 'rounded',
                                            }}
                                        />
                                        <Typography variant="body2" fontWeight="medium" noWrap sx={{ flex: 1 }}>
                                            {group.appName}
                                        </Typography>
                                        <Typography variant="body2" color="error.main">
                                            {group.tasks.length} failed
                                        </Typography>
                                    </ListItemButton>
                                ))}
                            </Stack>
                            {failedGroupsByApp.length === 0 && (
                                <Typography variant="body2" color="text.secondary">
                                    No failed tasks.
                                </Typography>
                            )}
                        </PageSection>

                        <PageSection title="Completed" description="Processes filtered by app and completed status.">
                            <Stack spacing={1}>
                                {completedGroupsByApp.map((group) => (
                                    <ListItemButton
                                        key={`completed-${group.appName}`}
                                        sx={summaryListItemSx}
                                        onClick={() =>
                                            goToProcesses({
                                                filters: {
                                                    app: group.service,
                                                    status: ETaskStatus.FINISHED,
                                                },
                                            })
                                        }
                                    >
                                        <AvatarBrainlife
                                            {...group.app}
                                            avatarProps={{
                                                sx: { width: 28, height: 28 },
                                                variant: 'rounded',
                                            }}
                                        />
                                        <Typography variant="body2" fontWeight="medium" noWrap sx={{ flex: 1 }}>
                                            {group.appName}
                                        </Typography>
                                        <Typography variant="body2" color="success.main">
                                            {group.tasks.length} completed
                                        </Typography>
                                    </ListItemButton>
                                ))}
                            </Stack>
                            {completedGroupsByApp.length === 0 && (
                                <Typography variant="body2" color="text.secondary">
                                    No completed tasks.
                                </Typography>
                            )}
                        </PageSection>

                        {!hasNeedsActionItems && (
                            <PageSection title="No action needed">
                                <Typography variant="body2" color="text.secondary">
                                    {activeRules.length === 0
                                        ? 'No active automations.'
                                        : 'Nothing is blocking automations from running.'}
                                </Typography>
                            </PageSection>
                        )}
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <Stack spacing={2}>
                            <PageSection
                                title="Recent Updates"
                                description="Most recently updated automations in this project."
                            >
                                <SummaryRecentUpdates rules={activeRules ?? []} />
                            </PageSection>
                            <PageSection
                                title="Resources in use"
                                description="Jobs running in this project are using these resources."
                            >
                                <SummaryResourcesInUse resourcesInUse={resourcesInUse} />
                            </PageSection>
                        </Stack>
                    </Box>
                </Grid>
            </Grid>
        </Stack>
    );
}

export default ProjectProcessingSummary;
