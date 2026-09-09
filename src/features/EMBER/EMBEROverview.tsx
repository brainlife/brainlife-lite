import { Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FileText, FilePenLine } from 'lucide-react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { emberQueries } from '@/hooks/emberQueries';
import EMBERPageSidebar from './components/EMBERPageSidebar';
import EMBERVersionSection from './components/EMBERVersionSection';
import EMBERPageHeader from './components/EMBERPageHeader';

const overviewPaddingSx = { pt: 2, pb: 6 };

function EMBEROverview() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isError } = useQuery(emberQueries.detail(id));
    const dataset = rawData && 'results' in rawData ? null : rawData;
    const displayVersion = dataset?.most_recent_published_version || dataset?.draft_version;

    if (isError) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this dataset. Please try again.
                </Typography>
                <Button component={RouterLink} to="/public-datasets/ember" size="small" sx={{ mt: 1 }}>
                    Back to EMBER
                </Button>
            </Box>
        );
    }

    if (!dataset) {
        return null;
    }

    return (
        <Box sx={overviewPaddingSx}>
            <Box sx={{ mb: 3.5 }}>
                <EMBERPageHeader dataset={dataset} displayVersion={displayVersion} />
                <Divider sx={{ my: 3 }} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        {dataset.most_recent_published_version && (
                            <EMBERVersionSection
                                title={`Published Version (v${dataset.most_recent_published_version.version})`}
                                icon={<FileText size={20} />}
                                version={dataset.most_recent_published_version}
                            />
                        )}
                        {dataset.draft_version && (
                            <EMBERVersionSection
                                title="Draft Version"
                                icon={<FilePenLine size={20} />}
                                version={dataset.draft_version}
                                isDraft
                            />
                        )}
                    </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <EMBERPageSidebar dataset={dataset} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default EMBEROverview;
