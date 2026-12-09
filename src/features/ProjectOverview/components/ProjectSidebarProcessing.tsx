import PageSection from '@/components/Layout/PageSection';
import { useAuth } from '@/contexts/AuthContext';
import {
    buildProcessesPath,
    buildSummaryPath,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import useProcessingSummaryNeedsAction from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import useProcessingSummaryTaskStatuses from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryTaskStatuses';
import { ETaskStatus } from '@/models/Instance.model';
import type { IProject } from '@/models/Project.model';
import { Box, Button, Link, Skeleton, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function ProjectSidebarProcessing({ project }: { project: IProject }) {
    const { auth } = useAuth();
    if (!auth?.payload?.sub) return null;
    return <ProcessingCounts project={project} />;
}

function ProcessingCounts({ project }: { project: IProject }) {
    const { runningTasks, failedTasks, isLoading: tasksLoading } = useProcessingSummaryTaskStatuses(project.group_id);
    const { needsActionItems, isLoading: needsActionLoading } = useProcessingSummaryNeedsAction(project._id);

    const counts = [
        {
            label: 'Running',
            value: runningTasks.length,
            color: 'info.main',
            to: buildProcessesPath(project._id, { status: ETaskStatus.RUNNING }),
        },
        {
            label: 'Failed',
            value: failedTasks.length,
            color: 'error.main',
            to: buildProcessesPath(project._id, { status: ETaskStatus.FAILED }),
        },
        {
            label: 'Needs action',
            value: needsActionItems.length,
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
            {tasksLoading || needsActionLoading ? (
                <Skeleton variant="rounded" height={56} />
            ) : (
                <Box
                    role="group"
                    aria-label="Processing"
                    sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, textAlign: 'center' }}
                >
                    {counts.map(({ label, value, color, to }) => (
                        <Button
                            key={label}
                            component={RouterLink}
                            to={to}
                            color="inherit"
                            sx={{ flexDirection: 'column', textTransform: 'none', py: 0.5 }}
                        >
                            <Typography variant="h5" sx={{ color: value ? color : 'text.disabled' }}>
                                {value}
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
