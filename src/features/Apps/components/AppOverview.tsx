import PageSection from '@/components/Layout/PageSection';
import Markdown from '@/components/Markdown/Markdown';
import { appQueries } from '@/hooks/appQueries';
import { Box, Grid, Link, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import AppExamples from './AppExamples';
import AppIODiagram from './AppIODiagram';
import AppPageHeader from './AppPageHeader';
import AppSidebar from './AppSidebar';

function AppOverview() {
    const { appId } = useParams<{ appId: string }>();
    const { data: app } = useQuery(appQueries.detail(appId));
    const { data: readme, isLoading: isReadmeLoading } = useQuery(appQueries.readme(app ?? undefined));

    if (!app) return null;

    const githubReadmeUrl = app.github ? `https://github.com/${app.github}#readme` : undefined;

    return (
        <Stack spacing={2}>
            <AppPageHeader app={app} />
            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={12} sx={{ minWidth: 0 }}>
                    <PageSection title="">
                        <AppIODiagram app={app} />
                    </PageSection>
                </Grid>
            </Grid>

            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>
                        <PageSection title="About">
                            {isReadmeLoading ? (
                                <Skeleton variant="rounded" height={200} />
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

                        <PageSection title="Example Workflows">
                            <AppExamples app={app} />
                        </PageSection>
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <AppSidebar app={app} />
                    </Box>
                </Grid>
            </Grid>
        </Stack>
    );
}

export default AppOverview;
