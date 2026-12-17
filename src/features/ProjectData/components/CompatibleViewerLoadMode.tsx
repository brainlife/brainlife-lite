import { Alert, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { Check } from 'lucide-react';
import { SceneLayer } from '@/features/ProjectData/compatibleViewerScene';

interface CompatibleViewerLoadModeProps {
    datasetId: string;
    isAdditionalImage: boolean;
    locked: boolean;
    sceneLayers: SceneLayer[];
    error: string;
    onLoadModeChange: (datasetId: string, isAdditionalImage: boolean) => void;
}

export default function CompatibleViewerLoadMode({
    datasetId,
    isAdditionalImage,
    locked,
    sceneLayers,
    error,
    onLoadModeChange,
}: CompatibleViewerLoadModeProps) {
    return (
        <Stack spacing={0.75} sx={{ px: 1, pb: 1, pt: 0.5 }}>
            <Typography variant="caption" id={`load-mode-${datasetId}`}>
                Open selected files as
            </Typography>
            <ToggleButtonGroup
                exclusive
                size="small"
                disabled={locked}
                aria-labelledby={`load-mode-${datasetId}`}
                value={isAdditionalImage ? 'overlay' : 'segmentation'}
                onChange={(_, value) => {
                    if (!value) return;
                    onLoadModeChange(datasetId, value === 'overlay');
                }}
                sx={{
                    alignSelf: 'flex-start',
                    '& .MuiToggleButton-root': {
                        textTransform: 'none',
                        gap: 0.5,
                        bgcolor: 'background.paper',
                        '&.Mui-selected': {
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            borderColor: 'primary.main',
                            fontWeight: 600,
                            '&:hover': {
                                bgcolor: 'primary.dark',
                            },
                        },
                        '&.Mui-focusVisible': {
                            outline: '2px solid',
                            outlineColor: 'primary.main',
                            outlineOffset: 2,
                        },
                        fontSize: '0.75rem',
                        px: 1.25,
                        py: 0.5,
                    },
                }}
            >
                <ToggleButton value="segmentation">
                    <Check
                        size={14}
                        aria-hidden="true"
                        style={{ visibility: isAdditionalImage ? 'hidden' : 'visible' }}
                    />
                    Segmentation
                </ToggleButton>
                <ToggleButton value="overlay">
                    <Check
                        size={14}
                        aria-hidden="true"
                        style={{ visibility: isAdditionalImage ? 'visible' : 'hidden' }}
                    />
                    Additional image
                </ToggleButton>
            </ToggleButtonGroup>
            <Typography variant="caption" color="text.secondary">
                {isAdditionalImage
                    ? 'View as an image layer rather than editable labels.'
                    : 'Editable labels over the base image.'}
            </Typography>
            {sceneLayers.some(
                (layer) =>
                    layer.datasetId === datasetId &&
                    layer.role === 'segmentation' &&
                    error.startsWith(`Cannot load segmentation “${layer.label}”`)
            ) && (
                <Alert severity="error" sx={{ mt: 1 }}>
                    {error}
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        To view this file as an image layer, choose Additional image. This does not register or align
                        the images.
                    </Typography>
                </Alert>
            )}
        </Stack>
    );
}
