import PageSection from '@/components/Layout/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import {
    buildProcessesPath,
    buildSummaryPath,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import useProcessingSummaryNeedsAction from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import useProcessingSummaryTaskStatuses from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryTaskStatuses';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import type { IProject } from '@/domains/project/Project.model';
import { Box, Button, Link, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

export default function ProjectSidebarProcessing({ project }: { project: IProject }) {
    const { auth } = useAuth();
    if (!auth?.payload?.sub) return null;
    return <ProcessingCounts project={project} />;
}

function ProcessingCounts({ project }: { project: IProject }) {
    const {
        runningTasks,
        failedTasks,
        isLoading: tasksLoading,
        isError: tasksError,
    } = useProcessingSummaryTaskStatuses(project.group_id);
    const {
        needsActionItems,
        isLoading: needsActionLoading,
        isError: needsActionError,
    } = useProcessingSummaryNeedsAction(project._id);
    // The rule logs only start once the rules arrive, so the rules request counts as loading too (shared cache).
    const { isLoading: rulesLoading, isError: rulesError } = useQuery(ruleQueries.projects.id(project._id, true));

    const counts = [
        {
            label: 'Running',
            value: runningTasks.length,
            isError: tasksError,
            color: 'info.main',
            to: buildProcessesPath(project._id, { status: ETaskStatus.RUNNING }),
        },
        {
            label: 'Failed',
            value: failedTasks.length,
            isError: tasksError,
            color: 'error.main',
            to: buildProcessesPath(project._id, { status: ETaskStatus.FAILED }),
        },
        {
            label: 'Needs action',
            value: needsActionItems.length,
            isError: rulesError || needsActionError,
            color: 'warning.main',
            to: buildSummaryPath(project._id),
        },
    ];

    return (
        <PageSection
            title="Processing"
            action={
                <Link component={RouterLink} to={buildSummaryPath(project._id)} variant="body2" underline="hover">
                    Open
                </Link>
            }
        >
            {tasksLoading || rulesLoading || needsActionLoading ? (
                <Skeleton variant="rounded" height={56} />
            ) : (
                <Box
                    role="group"
                    aria-label="Processing"
                    sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, textAlign: 'center' }}
                >
                    {counts.map(({ label, value, isError, color, to }) => (
                        <Button
                            key={label}
                            component={RouterLink}
                            to={to}
                            color="inherit"
                            sx={{ flexDirection: 'column', textTransform: 'none', py: 0.5 }}
                        >
                            <Typography
                                variant="h5"
                                sx={{ color: value && !isError ? color : 'text.disabled' }}
                                title={isError ? `Could not load the ${label.toLowerCase()} count` : undefined}
                            >
                                {isError ? '–' : value}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {label}
                            </Typography>
                        </Button>
                    ))}
                </Box>
            )}
        </PageSection>
    );
}
