import Breadcrumbs from '@/components/Breadcrumbs';
import Page from '@/components/Layout/Page';
import Tabs from '@/components/Tabs';
import { useAuth } from '@/contexts/AuthContext';
import { getAppsListPath } from '@/features/Apps/AppsPage.helpers';
import AppPageSkeleton from '@/features/Apps/components/AppPageSkeleton';
import { appQueries } from '@/hooks/appQueries';
import { Settings } from '@mui/icons-material';
import { Alert, Box, Button, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, matchPath, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

type AppPageTab = 'overview' | 'processes';

const appPageTabs = [
    { label: 'Overview', value: 'overview' as const },
    { label: 'Processes', value: 'processes' as const },
];

function AppPage() {
    const { appId } = useParams<{ appId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(appId));
    const appsListPath = getAppsListPath(app ?? undefined, userId);
    const tab: AppPageTab = matchPath('/apps/:appId/processes', pathname) ? 'processes' : 'overview';

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this app. Please try again.
                </Typography>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Page>
        );
    }

    if (isLoading) {
        return <AppPageSkeleton />;
    }

    if (!app) {
        return (
            <Page>
                <Alert severity="info">
                    This app could not be found, or you may not have access to it. Private apps are only visible to
                    members of the associated project.
                </Alert>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Page>
        );
    }

    const handleTabChange = (nextTab: AppPageTab) => {
        if (nextTab === 'processes') {
            navigate(`/apps/${appId}/processes`);
            return;
        }
        navigate(`/apps/${appId}`);
    };

    return (
        <Page>
            <Stack gap={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Breadcrumbs breadcrumbs={[{ name: 'Apps', path: appsListPath }, { name: app.name }]} />
                    {app._canedit && (
                        <Button
                            component={RouterLink}
                            to={`/apps/${app._id}/settings`}
                            variant="contained"
                            disableElevation
                            startIcon={<Settings />}
                            sx={{ flexShrink: 0 }}
                        >
                            Edit
                        </Button>
                    )}
                </Box>

                <Tabs tabs={appPageTabs} value={tab} onChange={handleTabChange} />

                {app.removed && (
                    <Alert severity="warning">
                        This app has been removed and is no longer listed in the apps catalog. It remains available
                        through direct link.
                        {app.deprecated_by && (
                            <>
                                {' '}
                                See the{' '}
                                <Link component={RouterLink} to={`/apps/${app.deprecated_by}`}>
                                    replacement app
                                </Link>{' '}
                                instead.
                            </>
                        )}
                    </Alert>
                )}

                <Outlet />
            </Stack>
        </Page>
    );
}

export default AppPage;
