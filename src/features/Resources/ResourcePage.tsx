import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { Alert, Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { isPublicResource, isResourceAdmin, isResourceOwner } from './ResourcesPage.helpers';
import ResourceSectionConfiguration from './components/ResourceSectionConfiguration';
import ResourceSectionJobs from './components/ResourceSectionJobs';
import ResourcePageHeader from './components/ResourcePageHeader';
import ResourcePageSidebar from './components/ResourcePageSidebar';
import ResourcePageSkeleton from './components/ResourcePageSkeleton';
import ResourcePageStatsBar from './components/ResourcePageStatsBar';

const resourcePagePaddingSx = { pt: 2, px: { xs: 1, md: 2, lg: 5, xl: 8 }, pb: 6 };

function ResourcePage() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { auth } = useAuth();
    const { data: resource, isLoading, isError } = useQuery(resourceQueries.resource.byId(resourceId));
    const userId = auth.payload.sub?.toString();
    const canEdit = resource ? isResourceOwner(resource, userId) || isResourceAdmin(resource, userId) : false;
    const resourcesListPath = resource
        ? `/resources?scope=${isPublicResource(resource) ? 'public' : 'mine'}`
        : '/resources?scope=public';
    const { data: taskData } = useQuery(resourceQueries.tasks.byResourceId(resourceId));

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={resourcePagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this resource. Please try again.
                </Typography>
                <Button component={RouterLink} to={resourcesListPath} size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={resourcePagePaddingSx}>
                <ResourcePageSkeleton />
            </Box>
        );
    }

    if (!resource) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={resourcePagePaddingSx}>
                <Alert severity="info">This resource could not be found, or you may not have access to it.</Alert>
                <Button component={RouterLink} to={resourcesListPath} size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Box>
        );
    }

    const runningJobCount = resource.active ? taskData?.running.length : 0;

    return (
        <Box margin={AppRoutesStyles.margin} sx={resourcePagePaddingSx}>
            <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Breadcrumbs
                    breadcrumbs={[{ name: 'Resources', path: resourcesListPath }, { name: resource.name }]}
                    accent="resources"
                />
                {canEdit && (
                    <Button
                        component={RouterLink}
                        to={`/resources/${resource._id}/settings`}
                        variant="contained"
                        disableElevation
                        startIcon={<Pencil size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        Edit
                    </Button>
                )}
            </Box>

            <Box sx={{ mb: 3.5 }}>
                <ResourcePageHeader resource={resource} />
                <Divider sx={{ my: 3 }} />
                <ResourcePageStatsBar resource={resource} runningJobCount={runningJobCount} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <ResourceSectionConfiguration resource={resource} />

                        <ResourceSectionJobs resourceId={resource._id} />
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <ResourcePageSidebar resource={resource} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default ResourcePage;
