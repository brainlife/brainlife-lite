import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    LinearProgress,
    MenuItem,
    Slider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import type { ReviewOverlay } from '@/domains/validation/ValidationImageReview.model';
import { useReviewVolume } from '@/domains/validation/useReviewVolume';
export default function ReviewVolume({
    files,
    mode,
    imageId,
}: {
    files: File[] | undefined;
    mode: ReviewOverlay;
    imageId: string;
}) {
    const view = useReviewVolume(files, mode, imageId);
    const disabled = view.loading || !!view.error;
    const labels =
        mode === 'errors'
            ? [
                  ['#46be9a', 'Overlap (TP)'],
                  ['#eb5aa3', 'Prediction only (FP)'],
                  ['#f0b53d', 'Reference only (FN)'],
              ]
            : [[mode === 'prediction' ? '#29c6e0' : '#f0b53d', mode === 'prediction' ? 'Prediction' : 'Reference']];
    return (
        <Stack spacing={1.5}>
            <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                <TextField
                    select
                    size="small"
                    label="Plane"
                    value={view.orientation}
                    onChange={(event) => view.changeOrientation(Number(event.target.value))}
                    disabled={disabled}
                    sx={{ minWidth: 140 }}
                >
                    <MenuItem value={0}>Axial</MenuItem>
                    <MenuItem value={1}>Coronal</MenuItem>
                    <MenuItem value={2}>Sagittal</MenuItem>
                </TextField>
                <FormControlLabel
                    control={
                        <Checkbox
                            size="small"
                            checked={view.outline}
                            onChange={(_, value) => view.changeOutline(value)}
                            disabled={disabled}
                        />
                    }
                    label="Outlines"
                />
                <Button size="small" onClick={view.reset} disabled={disabled}>
                    Reset view
                </Button>
            </Stack>
            {view.error && (
                <Alert severity="warning" action={<Button onClick={view.retry}>Retry</Button>}>
                    {view.error}
                </Alert>
            )}
            <Box sx={{ position: 'relative', bgcolor: '#101820', height: { xs: 300, sm: 380 }, overflow: 'hidden' }}>
                <Box ref={view.host} sx={{ height: '100%', visibility: disabled ? 'hidden' : 'visible' }} />
                {view.loading && (
                    <Box
                        role="status"
                        aria-label="Preparing image viewer"
                        sx={{ position: 'absolute', inset: 0, p: 3 }}
                    >
                        <LinearProgress />
                        <Typography color="white" variant="body2" mt={2}>
                            Preparing image and overlay…
                        </Typography>
                    </Box>
                )}
            </Box>
            <Stack direction="row" gap={2} flexWrap="wrap">
                {labels.map(([color, label]) => (
                    <Stack key={label} direction="row" alignItems="center" gap={0.75}>
                        <Box sx={{ width: 10, height: 10, bgcolor: color }} />
                        <Typography variant="caption">{label}</Typography>
                    </Stack>
                ))}
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={3}>
                <Box flex={2}>
                    <Typography variant="caption" id="review-slice">
                        Slice position
                    </Typography>
                    <Slider
                        aria-labelledby="review-slice"
                        value={view.slice}
                        min={0}
                        max={1}
                        step={0.001}
                        onChange={(_, value) => view.changeSlice(value as number)}
                        disabled={disabled}
                        size="small"
                    />
                </Box>
                <Box flex={1}>
                    <Typography variant="caption" id="review-opacity">
                        Overlay · {view.opacity}%
                    </Typography>
                    <Slider
                        aria-labelledby="review-opacity"
                        value={view.opacity}
                        onChange={(_, value) => view.changeOpacity(value as number)}
                        disabled={disabled}
                        size="small"
                    />
                </Box>
                <Box flex={1}>
                    <Typography variant="caption" id="review-zoom">
                        Zoom
                    </Typography>
                    <Slider
                        aria-labelledby="review-zoom"
                        min={0.5}
                        max={5}
                        step={0.1}
                        value={view.zoom}
                        onChange={(_, value) => view.changeZoom(value as number)}
                        disabled={disabled}
                        size="small"
                    />
                </Box>
            </Stack>
            <Typography variant="caption" color="text.secondary">
                Nonzero mask labels are shown as foreground.{' '}
                {mode === 'errors'
                    ? 'Colors compare foreground voxel by voxel; background agreement is transparent. This is a raw spatial view, not neighbor-corrected scoring.'
                    : 'Use the slice slider to explore the image. Overlay opacity does not affect scores.'}
            </Typography>
        </Stack>
    );
}
