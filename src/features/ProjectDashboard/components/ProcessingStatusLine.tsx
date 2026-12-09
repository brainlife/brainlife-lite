import PageSection from '@/components/Layout/PageSection';
import { buildSummaryPath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import useProcessingSummaryNeedsAction from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import useProcessingSummaryTaskStatuses from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryTaskStatuses';
import type { IProject } from '@/models/Project.model';
import { Button, Skeleton, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { processingStatusText } from '../ProjectDashboard.helpers';

export default function ProcessingStatusLine({ project }: { project: IProject }) {
    const { runningTasks, failedTasks, isLoading: tasksLoading } = useProcessingSummaryTaskStatuses(project.group_id);
    const { needsActionItems, isLoading: needsActionLoading } = useProcessingSummaryNeedsAction(project._id);

    return (
        <PageSection title="Processing">
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
                {tasksLoading || needsActionLoading ? (
                    <Skeleton variant="text" width={240} />
                ) : (
                    <Typography variant="body2">
                        {processingStatusText({
                            running: runningTasks.length,
                            failed: failedTasks.length,
                            needsAction: needsActionItems.length,
                        })}
                    </Typography>
                )}
                <Button size="small" component={RouterLink} to={buildSummaryPath(project._id)}>
                    Open Processing
                </Button>
            </Stack>
        </PageSection>
    );
}
