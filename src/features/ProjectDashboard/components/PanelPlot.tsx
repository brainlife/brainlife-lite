import BrainlifePlotly from '@/components/Plotly';
import { Box } from '@mui/material';
import { type Palette, useColorScheme, useTheme } from '@mui/material/styles';
import { useMemo } from 'react';
import type { DashboardPanel } from '../ProjectDashboard.helpers';
import { panelPlot } from './CardParticipants.helpers';

/** One Participants card panel (a participants or phenotype column), drawn in the page's light or dark scheme. */
export default function PanelPlot({ panel, height }: { panel: DashboardPanel; height: number }) {
    const theme = useTheme();
    const { mode, systemMode } = useColorScheme();
    // with CSS variables on, theme.palette always holds the light scheme; plotly needs the active scheme's colours
    const scheme = mode === 'system' ? systemMode : mode;
    const schemes = (theme as { colorSchemes?: Record<string, { palette: Palette }> }).colorSchemes;
    const palette = (scheme && schemes?.[scheme]?.palette) || theme.palette;
    const plot = useMemo(
        () => panelPlot(panel, { text: palette.text.primary, grid: palette.divider }),
        [panel, palette]
    );
    return (
        <Box sx={{ height, minWidth: 0 }} role="figure" aria-label={`${panel.column} plot`}>
            <BrainlifePlotly plotlyData={plot.data} plotlyLayout={plot.layout} fillHeight />
        </Box>
    );
}
