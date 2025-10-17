import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Button, Divider, Typography } from '@mui/material';
import { Bot } from 'lucide-react';
import CardDataGovernance from './components/CardDataGovernance';
import CardExplore from './components/CardExplore';
import CardLatestUpdates from './components/CardLatestUpdates';
import CardProjects from './components/CardProjects';
import CardResources from './components/CardResources';
import CardUsers from './components/CardUsers';
import CardAutomations from './components/CardAutomations';

function Hub() {
    return (
        <Box sx={{ pt: '1rem', pb: '2rem', backgroundColor: '#f6f6f6', minHeight: '100vh' }}>
            <Box margin={AppRoutesStyles.margin}>
                <Box
                    sx={{
                        display: 'grid',
                        // split view into a 12 x 12 grid
                        gridTemplateColumns: 'repeat(12, 1fr)',
                        gridTemplateRows: 'auto 300px 400px 300px',
                        gap: 3,
                    }}
                >
                    <Box
                        sx={{
                            // span the entire first row
                            // gridArea: 'row-start / column-start / row-end / column-end'
                            gridArea: '1 / 1 / 2 / 13',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Typography variant="h5">Dashboard</Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <Divider orientation="vertical" flexItem />
                            <Button
                                variant="contained"
                                color="inherit"
                                sx={{ backgroundColor: 'white', width: '140px' }}
                                size="large"
                            >
                                <Bot size={16} style={{ marginRight: '4px' }} />
                                <Typography sx={{ color: 'black', textTransform: 'none' }}>Assistant</Typography>
                            </Button>
                            <Button
                                variant="contained"
                                color="inherit"
                                sx={{ backgroundColor: 'white', width: '140px' }}
                                size="large"
                            >
                                <Typography
                                    sx={{
                                        color: 'black',
                                        textTransform: 'none',
                                    }}
                                >
                                    <span style={{ color: '#319795' }}>ez</span>GOV
                                </Typography>
                            </Button>
                            <Button
                                variant="contained"
                                color="inherit"
                                sx={{ backgroundColor: 'white', width: '140px' }}
                                size="large"
                            >
                                <Typography sx={{ color: 'black', textTransform: 'none' }}>
                                    <span style={{ color: '#3883e5' }}>ez</span>
                                    <span style={{ color: '#20ac5c' }}>BIDS</span>
                                </Typography>
                            </Button>
                        </Box>
                    </Box>
                    <Box sx={{ gridArea: '2 / 1 / 3 / 5', height: '100%' }}>
                        <CardExplore />
                    </Box>
                    <Box sx={{ gridArea: '2 / 5 / 3 / 9', height: '100%' }}>
                        <CardAutomations />
                    </Box>
                    <Box sx={{ gridArea: '2 / 9 / 4 / 13', height: '100%' }}>
                        <CardLatestUpdates />
                    </Box>
                    <Box sx={{ gridColumn: '1 / 9', gridRow: '3 / 4', height: '100%' }}>
                        <CardProjects />
                    </Box>
                    <Box sx={{ gridColumn: '1 / 5', gridRow: '4 / 5', height: '100%' }}>
                        <CardUsers />
                    </Box>
                    <Box sx={{ gridColumn: '5 / 9', gridRow: '4 / 5', height: '100%' }}>
                        <CardResources />
                    </Box>
                    <Box sx={{ gridColumn: '9 / 13', gridRow: '4 / 5', height: '100%' }}>
                        <CardDataGovernance />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default Hub;
