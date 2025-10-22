import AppRoutesStyles from '@/AppRoutes.styles';
import { Box, Button, Divider, Typography } from '@mui/material';
import { Bot, Construction } from 'lucide-react';
import CardDataGovernance from './components/CardDataGovernance';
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
                        gridTemplateRows: {
                            xs: 'auto repeat(4, 400px)',
                            md: 'auto repeat(3, 400px)',
                        },
                        gap: 4,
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
                                disabled
                            >
                                <Typography
                                    sx={{
                                        textTransform: 'none',
                                    }}
                                >
                                    <span
                                    // keep these colors for now when we enable this button
                                    // style={{ color: '#319795' }}
                                    >
                                        ez
                                    </span>
                                    GOV
                                </Typography>
                            </Button>
                            <Button
                                variant="contained"
                                color="inherit"
                                sx={{ backgroundColor: 'white', width: '140px' }}
                                size="large"
                                disabled
                            >
                                <Typography sx={{ textTransform: 'none' }}>
                                    <span
                                    // keep these colors for now when we enable this button
                                    // style={{ color: '#3883e5' }}
                                    >
                                        ez
                                    </span>
                                    <span
                                    // keep these colors for now when we enable this button
                                    // style={{ color: '#20ac5c' }}
                                    >
                                        BIDS
                                    </span>
                                </Typography>
                            </Button>
                        </Box>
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
                    {/* <Box
                        sx={{
                            gridArea: {
                                xs: '6 / 1 / 7 / 13',
                                md: '4 / 5 / 5 / 9',
                                lg: '4 / 5 / 5 / 9',
                            },
                            height: '100%',
                        }}
                    >
                        <CardUsers />
                    </Box> */}
                    {/* <Box
                        sx={{
                            gridArea: {
                                xs: '7 / 1 / 8 / 13',
                                md: '4 / 9 / 5 / 13',
                                lg: '4 / 9 / 5 / 13',
                            },
                            height: '100%',
                        }}
                    >
                        <CardDataGovernance />
                    </Box> */}
                </Box>
            </Box>
        </Box>
    );
}

export default Hub;
