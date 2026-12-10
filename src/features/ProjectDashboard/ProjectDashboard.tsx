import { dashboardQueries } from '@/hooks/dashboardQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { Alert, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import ProjectOverviewBand from './components/ProjectOverviewBand';

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));

    return (
        <Stack spacing={1} sx={{ mb: 1 }}>
            {/* ProjectOverview renders this only once the project has loaded, and shows its own error */}
            {project && (
                <ProjectOverviewBand
                    project={project}
                    summary={summaryQuery.data ?? null}
                    summaryLoading={summaryQuery.isPending}
                    summaryUnavailable={summaryQuery.isError}
                />
            )}
            {summaryQuery.isError && <Alert severity="info">Dashboard unavailable</Alert>}
        </Stack>
    );
}
