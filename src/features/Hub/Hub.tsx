import Page from '@/components/Layout/Page';
import { AssistantProvider } from '@/features/Assistant/contexts/AssistantContext';
import { Box, Drawer, Stack } from '@mui/material';
import { useState } from 'react';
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
import SkaiSidePanel, { SKAI_PANEL_WIDTH } from './components/SkaiSidePanel';
import { DashboardExportProvider } from './contexts/DashboardExportContext';

const wideAndNarrow = { xs: '1fr', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' };

/**
 * Dashboard: greeting and the SKAI bar, totals, then runs and what needs action, then recent projects and latest
 * runs, then data / compute / apps / resources. SKAI answers in a side panel that the page makes room for.
 */
function Hub() {
    const [skaiOpen, setSkaiOpen] = useState(false);

    return (
        // the chat lives on this page, so it keeps the dashboard's URL
        <AssistantProvider syncUrl={false}>
            <Box sx={{ mr: { md: skaiOpen ? `${SKAI_PANEL_WIDTH}px` : 0 }, transition: 'margin 300ms ease' }}>
                <Page>
                    <DashboardExportProvider>
                        <Stack spacing={1}>
                            <CardStatTiles>
                                <CardSkaiBar panelOpen={skaiOpen} onOpenPanel={() => setSkaiOpen(true)} />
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
            </Box>
            <Drawer
                variant="persistent"
                anchor="right"
                open={skaiOpen}
                slotProps={{ paper: { sx: { width: { xs: '100%', md: SKAI_PANEL_WIDTH }, border: 0 } } }}
            >
                <SkaiSidePanel onClose={() => setSkaiOpen(false)} />
            </Drawer>
        </AssistantProvider>
    );
}

export default Hub;
