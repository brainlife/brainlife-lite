import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Typography } from '@mui/material';
import AppsTable from './components/AppsTable';

function AppsPage() {
    return (
        <Box style={{ paddingTop: '0.5rem' }} margin={AppRoutesStyles.margin}>
            <Box>
                <Typography variant="h6" color="primary">
                    Apps Page
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Apps process data, taking in specific datatypes as input and outputting resulting datatypes.
                </Typography>

                <Box sx={{ marginTop: '1rem' }}>
                    <AppsTable />
                </Box>
            </Box>
        </Box>
    );
}

export default AppsPage;
