import { Box, Typography } from '@mui/material';
import CollectionsTable from './components/CollectionsTable';
import AppRoutesStyles from '@/AppRoutes.styles';

function CollectionsPage() {
    return (
        <Box style={{ paddingTop: '2rem' }} margin={AppRoutesStyles.margin}>
            <Box>
                <Typography variant="h6">Dataset Library</Typography>
                <Typography variant="body2" color="text.secondary">
                    Public dataset collections from external sources that are available for processing.
                </Typography>

                <Box sx={{ marginTop: '1rem' }}>
                    <CollectionsTable />
                </Box>
            </Box>
        </Box>
    );
}

export default CollectionsPage;
