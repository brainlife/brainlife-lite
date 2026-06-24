import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AppsTable from './components/AppsTable';

function AppsPage() {
    const navigate = useNavigate();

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
                    <AppsTable onRowClick={(app) => navigate(`/apps/${app._id}`)} />
                </Box>
            </Box>
        </Box>
    );
}

export default AppsPage;
