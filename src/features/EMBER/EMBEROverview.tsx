import { Box, Button, Divider, Grid, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { emberQueries } from '@/hooks/emberQueries';
import EMBERPageSidebar from './components/EMBERPageSidebar';
import EMBERVersionSection from './components/EMBERVersionSection';
import EMBERPageHeader from './components/EMBERPageHeader';

const overviewPaddingSx = { pt: 2, pb: 6 };

function EmberOverview() {
    const { identifier } = useParams<{ identifier: string }>();
    const { data: dandiset, isError } = useQuery(emberQueries.detail(identifier));
    const displayVersion = dandiset?.most_recent_published_version || dandiset?.draft_version;
    const { data: versionDetails } = useQuery(
        emberQueries.versionDetails(identifier || '', displayVersion?.version || '')
    );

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

    if (!dandiset) {
        return null;
    }

    return (
        <Box sx={overviewPaddingSx}>
            <Box sx={{ mb: 3.5 }}>
                <EMBERPageHeader dandiset={dandiset} displayVersion={displayVersion} versionDetails={versionDetails} />
                <Divider sx={{ my: 3 }} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <EMBERVersionSection dandiset={dandiset} versionDetails={versionDetails} />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <EMBERPageSidebar dandiset={dandiset} versionDetails={versionDetails} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default EmberOverview;
