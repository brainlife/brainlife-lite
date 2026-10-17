import { resourceQueries } from '@/hooks/resourceQueries';
import { Box, Grid, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ResourcePageHeader from './ResourcePageHeader';
import ResourcePageSidebar from './ResourcePageSidebar';
import ResourceSectionApps from './ResourceSectionApps';
import ResourceSectionConfiguration from './ResourceSectionConfiguration';

function ResourceOverview() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: resource } = useQuery(resourceQueries.resource.byId(resourceId));
    const { data: taskData } = useQuery(resourceQueries.tasks.byResourceId(resourceId));

    if (!resource) return null;

    const runningJobCount = resource.active ? taskData?.running.length : 0;

    return (
        <Stack spacing={2}>
            <ResourcePageHeader resource={resource} runningJobCount={runningJobCount} />

            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>
                        <ResourceSectionApps resource={resource} />
                        <ResourceSectionConfiguration resource={resource} />
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <ResourcePageSidebar resource={resource} />
                    </Box>
                </Grid>
            </Grid>
        </Stack>
    );
}

export default ResourceOverview;
