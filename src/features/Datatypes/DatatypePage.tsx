import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import Markdown from '@/components/Markdown/Markdown';
import PageSection from '@/components/PageSection';
import DatatypeApps from '@/features/Datatypes/components/DatatypeApps';
import DatatypeFiles from '@/features/Datatypes/components/DatatypeFiles';
import DatatypePageHeader from '@/features/Datatypes/components/DatatypePageHeader';
import DatatypePageSidebar from '@/features/Datatypes/components/DatatypePageSidebar';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Alert, Box, Button, Chip, Divider, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Calendar, FileText, FolderTree, LayoutGrid } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';

const datatypePagePaddingSx = { pt: 2, px: { xs: 1, md: 2, lg: 5, xl: 8 }, pb: 6 };

function DatatypePage() {
    const { datatypeId } = useParams<{ datatypeId: string }>();
    const { data: datatype, isLoading, isError } = useQuery(datatypeQueries.detail(datatypeId));

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={datatypePagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this datatype. Please try again.
                </Typography>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={datatypePagePaddingSx}>
                <Skeleton height={24} width={200} sx={{ mb: 1 }} />
                <Skeleton variant="rectangular" height={72} sx={{ mb: 3, borderRadius: 1 }} />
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

    if (!datatype) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={datatypePagePaddingSx}>
                <Alert severity="info">This datatype could not be found.</Alert>
                <Button component={RouterLink} to="/datatypes?scope=public" size="small" sx={{ mt: 1 }}>
                    Back to Datatypes
                </Button>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={datatypePagePaddingSx}>
            <Box sx={{ mb: 1 }}>
                <Breadcrumbs
                    breadcrumbs={[{ name: 'Datatypes', path: '/datatypes?scope=public' }, { name: datatype.name }]}
                    accent="datatypes"
                />
            </Box>

            <Box sx={{ mb: 2 }}>
                <DatatypePageHeader datatype={datatype} />
                <Divider sx={{ my: 2 }} />
                {datatype.create_date && (
                    <Chip
                        size="small"
                        variant="outlined"
                        icon={<Calendar size={14} />}
                        label={`Created: ${new Date(datatype.create_date).toLocaleDateString()}`}
                        sx={{ borderRadius: '14px', py: 0.5, px: 1, height: 'auto' }}
                    />
                )}
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <PageSection
                            title="Files & directories"
                            description="The following files/directories are expected to be part of this datatype"
                            icon={<FolderTree size={20} />}
                            accent="datatypes"
                        >
                            <DatatypeFiles datatype={datatype} />
                        </PageSection>

                        <PageSection title="About" icon={<FileText size={20} />} accent="datatypes">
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
                            description="Apps that take this datatype as input, or product this datatype as output"
                            icon={<LayoutGrid size={20} />}
                            accent="datatypes"
                        >
                            <DatatypeApps datatypeId={datatype._id || ''} />
                        </PageSection>
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <DatatypePageSidebar datatype={datatype} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default DatatypePage;
