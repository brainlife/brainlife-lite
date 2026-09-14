import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Markdown from '@/components/Markdown/Markdown';
import { useAuth } from '@/contexts/AuthContext';
import { getAppsListPath } from '@/features/Apps/AppsPage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { Alert, Box, Button, Divider, Grid, Link, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FileText, GitBranch, Layers, Pencil, Settings2 } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import AppConfigurations from './components/AppConfigurations';
import AppExamples from './components/AppExamples';
import AppIODiagram from './components/AppIODiagram';
import AppPageHeader from './components/AppPageHeader';
import PageSection from '@/components/PageSection';
import AppSidebar from './components/AppSidebar';
import AppStatsBar from './components/AppStatsBar';

const appPagePaddingSx = { pt: 2, px: { xs: 1, md: 2, lg: 5, xl: 8 }, pb: 6 };

function AppPage() {
    const { appId } = useParams<{ appId: string }>();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const { data: app, isLoading, isError } = useQuery(appQueries.detail(appId));
    const { data: readme, isLoading: isReadmeLoading } = useQuery(appQueries.readme(app ?? undefined));
    const appsListPath = getAppsListPath(app ?? undefined, userId);

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this app. Please try again.
                </Typography>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appPagePaddingSx}>
                <Skeleton height={24} width={200} sx={{ mb: 1 }} />
                <Skeleton variant="rectangular" width={120} height={120} sx={{ mb: 3, borderRadius: 1 }} />
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 1 }} />
                        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 1 }} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
                    </Grid>
                </Grid>
            </Box>
        );
    }

    if (!app) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appPagePaddingSx}>
                <Alert severity="info">
                    This app could not be found, or you may not have access to it. Private apps are only visible to
                    members of the associated project.
                </Alert>
                <Button component={RouterLink} to={appsListPath} size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Box>
        );
    }

    const githubReadmeUrl = app.github ? `https://github.com/${app.github}#readme` : undefined;

    return (
        <Box margin={AppRoutesStyles.margin} sx={appPagePaddingSx}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 3,
                }}
            >
                <Breadcrumbs breadcrumbs={[{ name: 'Apps', path: appsListPath }, { name: app.name }]} accent="apps" />
                {app._canedit && (
                    <Button
                        component={RouterLink}
                        to={`/apps/${app._id}/settings`}
                        variant="contained"
                        disableElevation
                        startIcon={<Pencil size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        Edit
                    </Button>
                )}
            </Box>

            {app.removed && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    This app has been removed and is no longer listed in the apps catalog. It remains available through
                    direct link.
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

            <Box sx={{ mb: 3.5 }}>
                <AppPageHeader app={app} />
                <Divider sx={{ my: 3 }} />
                <AppStatsBar app={app} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <PageSection title="Inputs & Outputs" icon={<GitBranch size={20} />} accent="apps">
                            <AppIODiagram app={app} />
                        </PageSection>

                        <PageSection title="Example Workflows" icon={<Layers size={20} />} accent="apps">
                            <AppExamples app={app} />
                        </PageSection>

                        <PageSection title="Readme" icon={<FileText size={20} />} accent="apps">
                            {isReadmeLoading ? (
                                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
                            ) : readme ? (
                                <Markdown markdown={readme} />
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    No readme available.
                                    {githubReadmeUrl && (
                                        <>
                                            {' '}
                                            <Link href={githubReadmeUrl} target="_blank" rel="noopener noreferrer">
                                                View on GitHub
                                            </Link>
                                        </>
                                    )}
                                </Typography>
                            )}
                        </PageSection>

                        <PageSection title="Configuration" icon={<Settings2 size={20} />} accent="apps">
                            <AppConfigurations app={app} />
                        </PageSection>
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <AppSidebar app={app} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default AppPage;
