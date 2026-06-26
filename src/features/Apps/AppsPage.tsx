import AppRoutesStyles from '@/AppRoutes.styles';
import { useAuth } from '@/contexts/AuthContext';
import { Box, Button, Typography } from '@mui/material';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppsTable from './components/AppsTable';
import NewAppModal from './components/NewAppModal';

function AppsPage() {
    const navigate = useNavigate();
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);

    const handleNewAppClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create an app' });
            return;
        }
        setIsNewAppModalOpen(true);
    }, [auth.payload.sub, enqueueSnackbar]);

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Box>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 0.5,
                    }}
                >
                    <Typography variant="h6" color="primary">
                        Apps Page
                    </Typography>
                    <Button
                        onClick={handleNewAppClick}
                        variant="contained"
                        disableElevation
                        size="small"
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        New App
                    </Button>
                </Box>
                <Typography variant="body2" color="text.secondary">
                    Apps process data, taking in specific datatypes as input and outputting resulting datatypes.
                </Typography>

                <Box sx={{ marginTop: '1rem' }}>
                    <AppsTable onRowClick={(app) => navigate(`/apps/${app._id}`)} />
                </Box>
            </Box>

            <NewAppModal isOpen={isNewAppModalOpen} onClose={() => setIsNewAppModalOpen(false)} />
        </Box>
    );
}

export default AppsPage;
