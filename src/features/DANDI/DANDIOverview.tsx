import { Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FileText, FilePenLine } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { dandiQueries } from '@/hooks/dandiQueries';
import DANDIPageSidebar from './components/DANDIPageSidebar';
import DANDIVersionSection from './components/DANDIVersionSection';
import DANDIPageHeader from './components/DANDIPageHeader';

const overviewPaddingSx = { pt: 2, pb: 6 };

function DANDIOverview() {
    const { identifier } = useParams<{ identifier: string }>();
    const { data: rawData, isError } = useQuery(dandiQueries.detail(identifier));
    const dandiset = rawData && 'results' in rawData ? null : rawData;
    const displayVersion = dandiset?.most_recent_published_version || dandiset?.draft_version;
    const { data: versionDetails } = useQuery({
        ...dandiQueries.versionDetails(identifier || '', displayVersion?.version || ''),
        enabled: !!identifier && !!displayVersion?.version,
    });

    if (isError) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this dataset. Please try again.
                </Typography>
                <Button component={RouterLink} to="/public-datasets/dandi" size="small" sx={{ mt: 1 }}>
                    Back to DANDI
                </Button>
            </Box>
        );
    }

    if (!dandiset) {
        return null;
    }

    return (
        <Box sx={overviewPaddingSx}>
            <Box sx={{ mb: 3.5 }}>
                <DANDIPageHeader dandiset={dandiset} displayVersion={displayVersion} versionDetails={versionDetails} />
                <Divider sx={{ my: 3 }} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        {dandiset.most_recent_published_version && (
                            <DANDIVersionSection
                                title={`Published Version (v${dandiset.most_recent_published_version.version})`}
                                icon={<FileText size={20} />}
                                version={dandiset.most_recent_published_version}
                            />
                        )}
                        {dandiset.draft_version && (
                            <DANDIVersionSection
                                title="Draft Version"
                                icon={<FilePenLine size={20} />}
                                version={dandiset.draft_version}
                                isDraft
                            />
                        )}
                    </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <DANDIPageSidebar dandiset={dandiset} versionDetails={versionDetails} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default DANDIOverview;
