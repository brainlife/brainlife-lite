import { Box, Link, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import MuiPreviewButtons from './MuiPreviewButtons';
import MuiPreviewCharts from './MuiPreviewCharts';
import MuiPreviewDataDisplay from './MuiPreviewDataDisplay';
import MuiPreviewFeedback from './MuiPreviewFeedback';
import MuiPreviewInputs from './MuiPreviewInputs';
import MuiPreviewNavigation from './MuiPreviewNavigation';
import MuiPreviewOverlays from './MuiPreviewOverlays';
import MuiPreviewPalette from './MuiPreviewPalette';
import MuiPreviewSurfaces from './MuiPreviewSurfaces';
import MuiPreviewTypography from './MuiPreviewTypography';

const sections = [
    ['palette', 'Palette'],
    ['typography', 'Typography'],
    ['buttons', 'Buttons'],
    ['inputs', 'Inputs'],
    ['feedback', 'Feedback'],
    ['data-display', 'Data display'],
    ['navigation', 'Navigation'],
    ['overlays', 'Overlays'],
    ['surfaces', 'Surfaces'],
    ['charts', 'Charts'],
] as const;

function MuiPreviewPage() {
    const { mode, setMode, systemMode } = useColorScheme();
    const resolvedMode = mode === 'system' ? systemMode : mode;

    return (
        <Box sx={{ pb: 6 }}>
            <Stack
                spacing={1.5}
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 2,
                    py: 2,
                    bgcolor: 'background.default',
                    borderBottom: 1,
                    borderColor: 'divider',
                }}
            >
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    justifyContent="space-between"
                >
                    <Typography variant="body2" color="text.secondary">
                        Resolved mode: {resolvedMode ?? '…'}
                    </Typography>
                    <ToggleButtonGroup
                        exclusive
                        size="small"
                        color="primary"
                        value={mode ?? null}
                        onChange={(_event, next: 'light' | 'dark' | 'system' | null) => {
                            if (!next) return;
                            setMode(next);
                            if (next !== 'system') localStorage.setItem('chakra-ui-color-mode', next);
                        }}
                    >
                        <ToggleButton value="light">Light</ToggleButton>
                        <ToggleButton value="dark">Dark</ToggleButton>
                        <ToggleButton value="system">System</ToggleButton>
                    </ToggleButtonGroup>
                </Stack>
                <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
                    {sections.map(([id, label]) => (
                        <Link key={id} href={`#${id}`} variant="body2" underline="hover">
                            {label}
                        </Link>
                    ))}
                </Stack>
            </Stack>
            <Stack spacing={3} sx={{ pt: 3 }}>
                <MuiPreviewPalette />
                <MuiPreviewTypography />
                <MuiPreviewButtons />
                <MuiPreviewInputs />
                <MuiPreviewFeedback />
                <MuiPreviewDataDisplay />
                <MuiPreviewNavigation />
                <MuiPreviewOverlays />
                <MuiPreviewSurfaces />
                <MuiPreviewCharts />
            </Stack>
        </Box>
    );
}

export default MuiPreviewPage;
