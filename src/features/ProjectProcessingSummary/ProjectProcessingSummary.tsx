import PageSection from '@/ui/Layout/PageSection';
import ProcessesListIcon from '@/ui/ProcessesListIcon';
import CardLatestRuns from '@/features/Hub/components/CardLatestRuns';
import CardMyResources from '@/features/Hub/components/CardMyResources';
import CardRunsChart from '@/features/Hub/components/CardRunsChart';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import InitialPrompt from '@/features/ProjectProcessing/components/InitialPrompt';
import { useAuth } from '@/app/AuthContext';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import SummaryNeedsAction from '@/features/ProjectProcessingSummary/components/SummaryNeedsAction';
import useProcessingSummaryNeedsAction from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import useProcessingSummaryTaskStatuses from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryTaskStatuses';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { Alert, Box, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Bot } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

const halves = { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' };

function ProjectProcessingSummary() {
    const { projectId } = useParams<{ projectId: string }>();
    const { goToPipeline, goToProcesses } = useProjectProcessingNavigation();
    const { auth } = useAuth();
    const userId = auth?.payload?.sub?.toString();
    const { data: project, isLoading: projectLoading } = useQuery(projectQueries.detail(projectId));
    const { needsActionItems, isLoading: needsActionLoading } = useProcessingSummaryNeedsAction(projectId);
    const {
        failedTasks,
        completedTasks,
        runningTasks,
        isLoading: statusTasksLoading,
    } = useProcessingSummaryTaskStatuses(project?.group_id);
    const { data: rules, isLoading: rulesLoading } = useQuery(ruleQueries.projects.id(projectId, true));
    const { data: hasInstance, isLoading: hasInstanceLoading } = useQuery(
        instanceQueries.project.hasOne(project?.group_id)
    );

    const scope = useMemo<DashboardScope | null>(() => (project ? { project } : null), [project]);

    const activeRules = useMemo(() => {
        return (rules ?? []).filter((rule) => rule.active && !rule.removed);
    }, [rules]);

    const hasRules = useMemo(() => {
        return (rules ?? []).filter((rule) => !rule.removed);
    }, [rules]);

    const goToProcessesWithStatus = (filters: { status?: ETaskStatus; app?: string }) => {
        goToProcesses({ filters });
    };

    if (projectLoading || rulesLoading || statusTasksLoading || hasInstanceLoading) {
        return (
            <Box mt={2}>
                <CircularProgress />
            </Box>
        );
    }

    if (!hasInstance && !hasRules) {
        return <InitialPrompt />;
    }

    return (
        <Stack spacing={2} pb={4}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {!needsActionLoading && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 1 }}>
                        <Typography
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                            color={needsActionItems.length > 0 ? 'warning' : 'default'}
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

            <PageSection title="Needs attention" description="Blockers preventing your automations from running.">
                {needsActionLoading ? (
                    <Alert severity="info" icon={<CircularProgress size={18} color="inherit" />}>
                        Fetching action items...
                    </Alert>
                ) : (
                    <SummaryNeedsAction items={needsActionItems} activeRuleCount={activeRules.length} />
                )}
            </PageSection>
            {project && scope && (
                <>
                    <CardRunsChart userId={userId} scope={scope} subtitle="This project" />
                    <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: halves }}>
                        <CardLatestRuns
                            userId={userId}
                            scope={scope}
                            subtitle="Runs that finished or failed most recently in this project"
                            emptyText="No runs in this project ended in the last 60 days."
                        />
                        <CardMyResources
                            userId={userId}
                            scope={scope}
                            title="Resources this project can use"
                            subtitle="Enabled for this project or used by it · this project's jobs · trend = its runs per week"
                            emptyText="No resources are enabled for this project or used by it."
                        />
                    </Box>
                </>
            )}
        </Stack>
    );
}

export default ProjectProcessingSummary;
