import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AppsTable from './AppsTable';

function PublicApps() {
    const navigate = useNavigate();

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Box sx={{ mb: 1 }}>
                <Typography variant="h5" color="section.apps" fontWeight={700} sx={{ mb: 1 }}>
                    Apps
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Apps process data, taking in specific datatypes as input and outputting resulting datatypes.
                </Typography>
            </Box>

            <Box sx={{ marginTop: '1rem' }}>
                <AppsTable onRowClick={(app) => navigate(`/apps/${app._id}`)} />
            </Box>
        </Box>
    );
}

export default PublicApps;
