import { Box, Divider, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const variants = [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'subtitle1',
    'subtitle2',
    'body1',
    'body2',
    'button',
    'caption',
    'overline',
] as const;

function MuiPreviewTypography() {
    const theme = useTheme();

    return (
        <MuiPreviewSection id="typography" title="Typography">
            <Stack spacing={1} divider={<Divider />}>
                {variants.map((variant) => (
                    <Typography key={variant} variant={variant}>
                        {variant} — The quick brown fox
                    </Typography>
                ))}
                <Typography sx={{ fontFamily: theme.typography.monospace }}>monospace — The quick brown fox</Typography>
            </Stack>
            <MuiPreviewLabel>color</MuiPreviewLabel>
            <Stack spacing={0.5}>
                <Typography color="textPrimary">textPrimary</Typography>
                <Typography color="textSecondary">textSecondary</Typography>
                <Typography color="textDisabled">textDisabled</Typography>
                <Typography color="primary">primary</Typography>
                <Typography color="secondary">secondary</Typography>
                <Typography color="error">error</Typography>
            </Stack>
            <MuiPreviewLabel>noWrap</MuiPreviewLabel>
            <Box sx={{ width: 220 }}>
                <Typography noWrap>This line is too long and should truncate with an ellipsis.</Typography>
            </Box>
            <MuiPreviewRow>
                <Typography variant="body2" align="left">
                    align left
                </Typography>
                <Typography variant="body2" align="center" sx={{ width: 160 }}>
                    align center
                </Typography>
                <Typography variant="body2" align="right" sx={{ width: 160 }}>
                    align right
                </Typography>
            </MuiPreviewRow>
        </MuiPreviewSection>
    );
}

export default MuiPreviewTypography;
