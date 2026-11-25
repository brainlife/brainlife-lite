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
import CardSkaiBar from './components/CardSkaiBar';
import CardStatTiles from './components/CardStatTiles';
import { DashboardExportProvider } from './contexts/DashboardExportContext';

const wideAndNarrow = { xs: '1fr', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' };

/**
 * Dashboard: greeting and the SKAI bar, totals, then runs and what needs action, then recent projects and latest
 * runs, then data / compute / apps / resources.
 */
function Hub() {
    return (
        <Page>
            <DashboardExportProvider>
                <Stack spacing={1}>
                    <CardStatTiles>
                        <CardSkaiBar />
                    </CardStatTiles>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardRunsChart />
                        <CardAttention />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardProjects />
                        <CardLatestRuns />
                    </Box>
                    <Box
                        sx={{
                            display: 'grid',
                            // four across only where each card keeps room for its name column
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, minmax(0, 1fr))',
                                xl: 'repeat(4, minmax(0, 1fr))',
                            },
                            gap: 1,
                        }}
                    >
                        <CardDatatypes />
                        <CardCompute />
                        <CardMyApps />
                        <CardMyResources />
                    </Box>
                </Stack>
            </DashboardExportProvider>
        </Page>
    );
}

export default Hub;
