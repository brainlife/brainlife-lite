import { Alert, AlertTitle, CircularProgress, LinearProgress, Skeleton, Stack } from '@mui/material';
import { paletteColors } from './muiPreviewColors';
import MuiPreviewSection, { MuiPreviewLabel, MuiPreviewRow } from './MuiPreviewSection';

const alertVariants = ['standard', 'filled', 'outlined'] as const;
const severities = ['success', 'info', 'warning', 'error'] as const;

function MuiPreviewFeedback() {
    return (
        <MuiPreviewSection id="feedback" title="Feedback">
            {alertVariants.map((variant) => (
                <Stack key={variant} spacing={1}>
                    <MuiPreviewLabel>{`Alert ${variant}`}</MuiPreviewLabel>
                    {severities.map((severity) => (
                        <Alert key={severity} variant={variant} severity={severity} onClose={() => undefined}>
                            <AlertTitle>{severity}</AlertTitle>
                            {variant} {severity} alert
                        </Alert>
                    ))}
                </Stack>
            ))}

            <MuiPreviewLabel>CircularProgress</MuiPreviewLabel>
            <MuiPreviewRow>
                {paletteColors.map((color) => (
                    <CircularProgress key={color} color={color} />
                ))}
                <CircularProgress size={24} />
                <CircularProgress size={56} />
                <CircularProgress variant="determinate" value={70} />
                <CircularProgress variant="determinate" value={70} size={56} />
                <CircularProgress enableTrackSlot variant="determinate" value={40} />
            </MuiPreviewRow>

            <MuiPreviewLabel>LinearProgress</MuiPreviewLabel>
            <Stack spacing={1.5} sx={{ maxWidth: 480 }}>
                {paletteColors.map((color) => (
                    <LinearProgress key={color} color={color} />
                ))}
                <LinearProgress variant="determinate" value={60} />
                <LinearProgress variant="buffer" value={60} valueBuffer={80} />
                <LinearProgress variant="query" />
            </Stack>

            <MuiPreviewLabel>Skeleton</MuiPreviewLabel>
            <Stack spacing={1} sx={{ maxWidth: 360 }}>
                <Skeleton variant="text" />
                <Skeleton variant="text" width="60%" />
                <MuiPreviewRow>
                    <Skeleton variant="circular" width={40} height={40} />
                    <Skeleton variant="rectangular" width={120} height={40} />
                    <Skeleton variant="rounded" width={120} height={40} />
                </MuiPreviewRow>
                <Skeleton variant="rounded" height={80} animation="wave" />
                <Skeleton variant="rounded" height={40} animation={false} />
            </Stack>
        </MuiPreviewSection>
    );
}

export default MuiPreviewFeedback;
