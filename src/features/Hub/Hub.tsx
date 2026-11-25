import Page from '@/components/Layout/Page';
import { Box, Stack } from '@mui/material';
import CardAttention from './components/CardAttention';
import CardCompute from './components/CardCompute';
import CardDatatypes from './components/CardDatatypes';
import CardLatestRuns from './components/CardLatestRuns';
import CardMyApps from './components/CardMyApps';
import CardMyResources from './components/CardMyResources';
import CardProjects from './components/CardProjects';
import CardRunsChart from './components/CardRunsChart';
import CardSkai from './components/CardSkai';
import CardStatTiles from './components/CardStatTiles';
import { DashboardExportProvider } from './contexts/DashboardExportContext';

const wideAndNarrow = { xs: '1fr', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' };

/** Dashboard: totals, then runs and what needs action, then data / compute / apps, then projects and SKAI, then latest runs and the resources you manage. */
function Hub() {
    return (
        <Page>
            <DashboardExportProvider>
                <Stack spacing={1}>
                    <CardStatTiles />
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardRunsChart />
                        <CardAttention />
                    </Box>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                            gap: 1,
                        }}
                    >
                        <CardDatatypes />
                        <CardCompute />
                        <CardMyApps />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardProjects />
                        <CardSkai />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardLatestRuns />
                        <CardMyResources />
                    </Box>
                </Stack>
            </DashboardExportProvider>
        </Page>
    );
}

export default Hub;
