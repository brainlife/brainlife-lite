import Breadcrumbs from '@/ui/Breadcrumbs';
import OverviewLayout from '@/ui/Layout/OverviewLayout';
import Page from '@/ui/Layout/Page';
import PageSection from '@/ui/Layout/PageSection';
import Markdown from '@/ui/Markdown/Markdown';
import { useAuth } from '@/app/AuthContext';
import { canEditDatatype, formatAppsCount } from '@/features/Datatypes/DatatypePage.helpers';
import DatatypeApps from '@/features/Datatypes/components/DatatypeApps';
import DatatypeFiles from '@/features/Datatypes/components/DatatypeFiles';
import DatatypeOfficialTags from '@/features/Datatypes/components/DatatypeOfficialTags';
import DatatypePageHeader from '@/features/Datatypes/components/DatatypePageHeader';
import DatatypePageSidebar from '@/features/Datatypes/components/DatatypePageSidebar';
import DatatypeSchema from '@/features/Datatypes/components/DatatypeSchema';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Settings } from '@mui/icons-material';
import { Alert, Box, Button, Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

function DatatypePage() {
    const { datatypeId } = useParams<{ datatypeId: string }>();
    const { auth } = useAuth();
    const { data: datatype, isLoading, isError } = useQuery(datatypeQueries.detail(datatypeId));
    const canEdit = canEditDatatype(datatype ?? undefined, auth.payload.sub, auth.payload.scopes?.warehouse);

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this datatype. Please try again.
                </Typography>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Page>
        );
    }

    if (isLoading) {
        return (
            <Page>
                <Stack spacing={2}>
                    <Skeleton height={24} width={220} />
                    <Paper elevation={0} sx={{ px: 2.5, py: 2, minWidth: 0 }}>
                        <Skeleton variant="text" width="36%" height={36} />
                        <Skeleton variant="text" width="92%" />
                        <Skeleton variant="text" width="70%" />
                        <Skeleton variant="rounded" width={148} height={28} sx={{ mt: 1.5, borderRadius: '14px' }} />
                    </Paper>
                    <Grid container spacing={2} alignItems="flex-start">
                        <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                            <Stack spacing={2}>
                                <Skeleton variant="rounded" height={160} />
                                <Skeleton variant="rounded" height={120} />
                                <Skeleton variant="rounded" height={200} />
                            </Stack>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Stack spacing={2}>
                                <Skeleton variant="rounded" height={120} />
                                <Skeleton variant="rounded" height={160} />
                                <Skeleton variant="rounded" height={120} />
                            </Stack>
                        </Grid>
                    </Grid>
                </Stack>
            </Page>
        );
    }

    if (!datatype) {
        return (
            <Page>
                <Alert severity="info">This datatype could not be found.</Alert>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Page>
        );
    }

    return (
        <Page>
            <Stack gap={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Breadcrumbs
                        breadcrumbs={[{ name: 'Datatypes', path: '/datatypes?scope=public' }, { name: datatype.name }]}
                    />
                    {canEdit && datatype._id && (
                        <Button
                            component={RouterLink}
                            to={`/datatypes/${datatype._id}/settings`}
                            variant="contained"
                            startIcon={<Settings />}
                            sx={{ flexShrink: 0 }}
                        >
                            Edit
                        </Button>
                    )}
                </Box>

                <OverviewLayout
                    header={<DatatypePageHeader datatype={datatype} />}
                    main={
                        <>
                            <PageSection
                                title="Files & directories"
                                description="The following files/directories are expected to be part of this datatype"
                            >
                                <DatatypeFiles datatype={datatype} />
                            </PageSection>

                            <PageSection
                                title="Official tags"
                                description="Tags officially supported for this datatype"
                            >
                                <DatatypeOfficialTags datatype={datatype} />
                            </PageSection>

                            <PageSection title="About">
                                {datatype.readme ? (
                                    <Markdown markdown={datatype.readme} />
                                ) : (
                                    <Typography variant="body2" color="text.secondary">
                                        No description available.
                                    </Typography>
                                )}
                            </PageSection>

                            <PageSection
                                title="Apps"
                                description={[
                                    'Apps that take this datatype as input, or produce it as output.',
                                    formatAppsCount(datatype.apps),
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                            >
                                <DatatypeApps datatypeId={datatype._id || ''} />
                            </PageSection>

                            <DatatypeSchema datatype={datatype} />
                        </>
                    }
                    sidebar={<DatatypePageSidebar datatype={datatype} />}
                />
            </Stack>
        </Page>
    );
}

export default DatatypePage;
