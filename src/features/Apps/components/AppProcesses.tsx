import PageSection from '@/components/Layout/PageSection';
import { appQueries } from '@/domains/app/appQueries';
import { Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import AppRecentJobsTable from './AppRecentJobsTable';

function AppProcesses() {
    const { appId } = useParams<{ appId: string }>();
    const { data: app } = useQuery(appQueries.detail(appId));

    if (!app) return null;

    return (
        <Stack spacing={2}>
            <PageSection title="Recent">
                {app.github ? (
                    <AppRecentJobsTable github={app.github} />
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        No recent jobs
                    </Typography>
                )}
            </PageSection>
        </Stack>
    );
}

export default AppProcesses;
