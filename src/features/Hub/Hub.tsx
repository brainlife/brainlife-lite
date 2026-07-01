import AppRoutesStyles from '@/AppRoutes.styles';
import { Box } from '@mui/material';
import CardAutomations from './components/CardAutomations';
import CardLatestUpdates from './components/CardLatestUpdates';
import CardProjects from './components/CardProjects';
import CardResources from './components/CardResources';

function Hub() {
    return (
        <Box sx={{ pt: '1rem', pb: '2rem', backgroundColor: '#f6f6f6', minHeight: '100vh' }}>
            <Box margin={AppRoutesStyles.margin}>
                <Box
                    sx={{
                        display: 'grid',
                        // split view into a 12 x 12 grid
                        gridTemplateColumns: 'repeat(12, 1fr)',
                        gridTemplateRows: {
                            xs: 'auto repeat(4, 400px)',
                            md: 'auto repeat(3, 400px)',
                        },
                        gap: 4,
                    }}
                >
                    <Box
                        sx={{
                            gridArea: {
                                xs: '3 / 1 / 4 / 13',
                                md: '2 / 1 / 3 / 8',
                                lg: '2 / 1 / 3 / 9',
                            },
                            height: '100%',
                        }}
                    >
                        <CardProjects />
                    </Box>
                    <Box
                        sx={{
                            gridArea: {
                                xs: '4 / 1 / 5 / 13',
                                md: '3 / 1 / 4 / 8',
                                lg: '3 / 1 / 4 / 9',
                            },
                            height: '100%',
                        }}
                    >
                        <CardAutomations />
                    </Box>
                    <Box
                        sx={{
                            gridArea: {
                                xs: '2 / 1 / 3 / 13',
                                md: '2 / 8 / 4 / 13',
                                lg: '2 / 9 / 4 / 13',
                            },
                            height: '100%',
                        }}
                    >
                        <CardLatestUpdates />
                    </Box>
                    <Box
                        sx={{
                            gridArea: {
                                xs: '5 / 1 / 6 / 13',
                                md: '4 / 1 / 5 / 13',
                                lg: '4 / 1 / 5 / 13',
                            },
                            height: '100%',
                        }}
                    >
                        <CardResources />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default Hub;
