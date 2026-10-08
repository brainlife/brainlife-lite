import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Typography } from '@mui/material';
import CardAutomations from './components/CardAutomations';
import CardLatestUpdates from './components/CardLatestUpdates';
import CardProjects from './components/CardProjects';
import CardResources from './components/CardResources';
import CardSkai from './components/CardSkai';

function Hub() {
    return (
        <Box margin={AppRoutesStyles.margin} sx={{ ...AppRoutesStyles.padding, minHeight: '100vh' }}>
            <Typography variant="h5" color="primary.main" sx={{ mb: 2 }}>
                Dashboard
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(12, 1fr)',
                    gridTemplateRows: {
                        xs: 'auto auto 420px 400px 400px',
                        md: '220px 420px 400px',
                    },
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        gridArea: {
                            xs: '1 / 1 / 2 / 13',
                            md: '1 / 1 / 2 / 8',
                            lg: '1 / 1 / 2 / 9',
                        },
                        height: '100%',
                    }}
                >
                    <CardSkai />
                </Box>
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
                            xs: '2 / 1 / 3 / 13',
                            md: '1 / 8 / 3 / 13',
                            lg: '1 / 9 / 3 / 13',
                        },
                        height: '100%',
                    }}
                >
                    <CardLatestUpdates />
                </Box>
                <Box
                    sx={{
                        gridArea: {
                            xs: '4 / 1 / 5 / 13',
                            md: '3 / 1 / 4 / 7',
                            lg: '3 / 1 / 4 / 7',
                        },
                        height: '100%',
                    }}
                >
                    <CardAutomations />
                </Box>
                <Box
                    sx={{
                        gridArea: {
                            xs: '5 / 1 / 6 / 13',
                            md: '3 / 7 / 4 / 13',
                            lg: '3 / 7 / 4 / 13',
                        },
                        height: '100%',
                    }}
                >
                    <CardResources />
                </Box>
            </Box>
        </Box>
    );
}

export default Hub;
