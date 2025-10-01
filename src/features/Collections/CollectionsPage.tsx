import { Box, Typography } from '@mui/material';
import CollectionsTable from './components/CollectionsTable';
import AppRoutesStyles from '@/AppRoutes.styles';

function CollectionsPage() {
    return (
        <Box style={{ paddingTop: '0.5rem' }} margin={AppRoutesStyles.margin}>
            <Box>
                <Typography variant="h6">Public Dataset Collections Page</Typography>
                <Typography variant="body2" color="text.secondary">
                    Public dataset collections are collections of datasets form sources such as OpenNeuro that are
                    publicly available for processing.
                </Typography>

                <Box sx={{ marginTop: '1rem' }}>
                    <CollectionsTable />
                </Box>
            </Box>
        </Box>
    );
}

export default CollectionsPage;
