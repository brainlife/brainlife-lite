import { dashboardQueries } from '@/domains/dashboard/dashboardQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { Alert, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import CardParticipants from './components/CardParticipants';
import CardProtocolCompliance from './components/CardProtocolCompliance';
import ProjectRoleLine from './components/ProjectRoleLine';
import ProjectResourceCards from './components/ProjectResourceCards';

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));

    return (
        <Stack spacing={1}>
            {/* ProjectOverview renders this only once the project has loaded, and shows its own error */}
            {project && <ProjectRoleLine project={project} />}
            {project && <ProjectResourceCards project={project} />}
            {project && <CardProtocolCompliance project={project} />}
            {/* participants.tsv has its own gate, so the card does not wait for the dashboard summary */}
            <CardParticipants projectId={projectId} />
            {summaryQuery.isError && <Alert severity="info">Dashboard unavailable</Alert>}
        </Stack>
    );
}
