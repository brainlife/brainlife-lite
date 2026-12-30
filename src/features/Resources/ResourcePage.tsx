import Breadcrumbs from '@/ui/Breadcrumbs';
import Page from '@/ui/Layout/Page';
import Tabs from '@/ui/Tabs';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { Settings } from '@mui/icons-material';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { matchPath, Outlet, Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { isPublicResource } from '@/domains/resource/Resource.helpers';
import ResourcePageSkeleton from './components/ResourcePageSkeleton';

type ResourcePageTab = 'overview' | 'processes' | 'usage';

const resourcePageTabs = [
    { label: 'Overview', value: 'overview' as const },
    { label: 'Processes', value: 'processes' as const },
    { label: 'Usage', value: 'usage' as const },
];

function tabFromPath(pathname: string): ResourcePageTab {
    if (matchPath('/resources/:resourceId/processes', pathname)) return 'processes';
    if (matchPath('/resources/:resourceId/usage', pathname)) return 'usage';
    return 'overview';
}

function ResourcePage() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { data: resource, isLoading, isError } = useQuery(resourceQueries.resource.byId(resourceId));
    const canEdit = !!resource && resource._canedit; // this _canedit is set in the backend
    const resourcesListPath = resource
        ? `/resources?scope=${isPublicResource(resource) ? 'public' : 'mine'}`
        : '/resources?scope=public';
    const tab = tabFromPath(pathname);

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this resource. Please try again.
                </Typography>
                <Button component={RouterLink} to={resourcesListPath} size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Page>
        );
    }

    if (isLoading) {
        return (
            <Page>
                <ResourcePageSkeleton />
            </Page>
        );
    }

    if (!resource) {
        return (
            <Page>
                <Alert severity="info">This resource could not be found, or you may not have access to it.</Alert>
                <Button component={RouterLink} to={resourcesListPath} size="small" sx={{ mt: 1 }}>
                    Back to Resources
                </Button>
            </Page>
        );
    }

    const handleTabChange = (nextTab: ResourcePageTab) => {
        if (nextTab !== 'overview') {
            navigate(`/resources/${resourceId}/${nextTab}`);
            return;
        }
        navigate(`/resources/${resourceId}`);
    };

    return (
        <Page>
            <Stack gap={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Breadcrumbs
                        breadcrumbs={[{ name: 'Resources', path: resourcesListPath }, { name: resource.name }]}
                    />
                    {canEdit && (
                        <Button
                            component={RouterLink}
                            to={`/resources/${resource._id}/settings`}
                            variant="contained"
                            startIcon={<Settings />}
                            sx={{ flexShrink: 0 }}
                        >
                            Edit
                        </Button>
                    )}
                </Box>

                <Tabs tabs={resourcePageTabs} value={tab} onChange={handleTabChange} />
                <Outlet />
            </Stack>
        </Page>
    );
}

export default ResourcePage;
