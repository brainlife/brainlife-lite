import { Box, Stack, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { useEffect, useRef, useState } from 'react';
import MuiPreviewSection from './MuiPreviewSection';

const swatches = [
    'primary.light',
    'primary.main',
    'primary.dark',
    'primary.contrastText',
    'secondary.light',
    'secondary.main',
    'secondary.dark',
    'secondary.contrastText',
    'error.main',
    'warning.main',
    'info.main',
    'success.main',
    'background.default',
    'background.paper',
    'text.primary',
    'text.secondary',
    'text.disabled',
    'divider',
    'action.active',
    'action.hover',
    'action.selected',
    'action.disabled',
    'action.disabledBackground',
    'nav',
    'surfaceMuted',
    'section.projects',
    'section.apps',
    'section.resources',
    'section.datatypes',
] as const;

function Swatch({ token }: { token: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const { mode, systemMode } = useColorScheme();
    const [computed, setComputed] = useState('');

    useEffect(() => {
        if (!ref.current) return;
        setComputed(getComputedStyle(ref.current).backgroundColor);
    }, [mode, systemMode, token]);

    return (
        <Stack spacing={0.5} sx={{ width: 156 }}>
            <Box ref={ref} sx={{ height: 56, borderRadius: 1, border: 1, borderColor: 'divider', bgcolor: token }} />
            <Typography variant="caption">{token}</Typography>
            <Typography variant="caption" color="text.secondary">
                {computed}
            </Typography>
        </Stack>
    );
}

function MuiPreviewPalette() {
    return (
        <MuiPreviewSection id="palette" title="Palette">
            <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap">
                {swatches.map((token) => (
                    <Swatch key={token} token={token} />
                ))}
            </Stack>
        </MuiPreviewSection>
    );
}

export default MuiPreviewPalette;
