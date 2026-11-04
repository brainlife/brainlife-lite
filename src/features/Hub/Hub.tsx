import Page from '@/components/Layout/Page';
import { Box } from '@mui/material';
import CardProjects from './components/CardProjects';
import CardResources from './components/CardResources';
import CardSkai from './components/CardSkai';
import CardUpdates from './components/CardUpdates';

const dashboardCellSx = {
    minWidth: 0,
    height: { xs: 400, md: '100%' },
    minHeight: { md: 0 },
    overflow: 'hidden',
} as const;

function Hub() {
    return (
        <Page
            sx={{
                boxSizing: 'border-box',
                height: { md: '100dvh' },
                display: 'flex',
                flexDirection: 'column',
                overflow: { md: 'hidden' },
            }}
        >
            <Box
                sx={{
                    flex: { md: '1 1 auto' },
                    minHeight: { md: 0 },
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
                    gridTemplateRows: { md: 'repeat(6, minmax(0, 1fr))' },
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        ...dashboardCellSx,
                        order: { xs: 2, md: 0 },
                        height: { xs: 420, md: '100%' },
                        gridColumn: { md: '2 / 3' },
                        gridRow: { md: '3 / 7' },
                    }}
                >
                    <CardProjects />
                </Box>
                <Box
                    sx={{
                        ...dashboardCellSx,
                        order: { xs: 1, md: 0 },
                        height: { xs: 200, md: '100%' },
                        gridColumn: { md: '2 / 3' },
                        gridRow: { md: '1 / 3' },
                    }}
                >
                    <CardSkai />
                </Box>
                <Box
                    sx={{
                        ...dashboardCellSx,
                        order: { xs: 3, md: 0 },
                        gridColumn: { md: '1 / 2' },
                        gridRow: { md: '1 / 4' },
                    }}
                >
                    <CardUpdates />
                </Box>
                <Box
                    sx={{
                        ...dashboardCellSx,
                        order: { xs: 4, md: 0 },
                        gridColumn: { md: '1 / 2' },
                        gridRow: { md: '4 / 7' },
                    }}
                >
                    <CardResources />
                </Box>
            </Box>
        </Page>
    );
}

export default Hub;
