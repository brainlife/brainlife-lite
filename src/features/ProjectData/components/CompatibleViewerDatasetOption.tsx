import { Box, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { IDataset } from '@/domains/dataset/Dataset.model';
import {
    datasetLabel,
    datatypeName,
    formatBytes,
    layerKey,
    LayerRole,
    SceneLayer,
} from '@/features/ProjectData/compatibleViewerScene';
import CompatibleViewerLoadMode from './CompatibleViewerLoadMode';

interface CompatibleViewerDatasetOptionProps {
    dataset: IDataset;
    role: LayerRole;
    isItk: boolean;
    isChosen: boolean;
    locked: boolean;
    files: SceneLayer[];
    sceneLayers: SceneLayer[];
    isLayerEnabled: (layer: SceneLayer) => boolean;
    isAdditionalImage: boolean;
    error: string;
    onDatasetToggle: (datasetId: string, checked: boolean) => void;
    onFileToggle: (key: string, checked: boolean) => void;
    onLoadModeChange: (datasetId: string, isAdditionalImage: boolean) => void;
}

export default function CompatibleViewerDatasetOption({
    dataset,
    role,
    isItk,
    isChosen,
    locked,
    files,
    sceneLayers,
    isLayerEnabled,
    isAdditionalImage,
    error,
    onDatasetToggle,
    onFileToggle,
    onLoadModeChange,
}: CompatibleViewerDatasetOptionProps) {
    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: isChosen ? 'primary.main' : 'divider',
                bgcolor: isChosen ? 'action.hover' : 'background.paper',
                transition: 'border-color 150ms ease',
                borderRadius: 2,
                px: 1.5,
                py: 0.5,
            }}
        >
            <FormControlLabel
                sx={{ width: '100%', m: 0 }}
                control={
                    <Checkbox
                        disabled={locked}
                        checked={isChosen}
                        onChange={(_, checked) => onDatasetToggle(dataset._id!, checked)}
                    />
                }
                label={
                    <Box>
                        <Typography variant="body2" fontWeight={500}>
                            {datasetLabel(dataset)}
                        </Typography>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', overflowWrap: 'anywhere' }}
                        >
                            {datatypeName(dataset)} ·{' '}
                            {dataset.meta?.session ? `Session ${dataset.meta.session} · ` : ''}
                            Dataset ID: {dataset._id}
                        </Typography>
                    </Box>
                }
            />
            {isChosen && (
                <Stack spacing={0.75} sx={{ pl: { xs: 1, sm: 4.5 }, pb: 1 }}>
                    {role === 'overlay' && (
                        <Typography variant="caption" color="text.secondary">
                            {isItk ? 'Images to load' : 'Maps to load'}
                        </Typography>
                    )}
                    <Box
                        sx={
                            isItk && role === 'segmentation'
                                ? {
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      borderRadius: 1,
                                      bgcolor: 'action.selected',
                                      px: 1,
                                      py: 0.25,
                                  }
                                : undefined
                        }
                    >
                        {files.map((file) => (
                            <FormControlLabel
                                key={layerKey(file)}
                                sx={{
                                    m: 0,
                                    px: 1,
                                    py: 0.25,
                                    border: isItk && role === 'segmentation' ? 'none' : '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    bgcolor:
                                        isItk && role === 'segmentation'
                                            ? 'transparent'
                                            : isLayerEnabled(file)
                                              ? 'action.selected'
                                              : 'transparent',
                                    '& .MuiFormControlLabel-label': {
                                        flex: 1,
                                        minWidth: 0,
                                    },
                                }}
                                control={
                                    <Checkbox
                                        size="small"
                                        disabled={locked}
                                        checked={isLayerEnabled(file)}
                                        onChange={(_, checked) => onFileToggle(layerKey(file), checked)}
                                    />
                                }
                                label={
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 2,
                                        }}
                                    >
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                overflowWrap: 'anywhere',
                                            }}
                                        >
                                            {file.path}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                                            {file.size == null ? 'Size unavailable' : formatBytes(file.size)}
                                        </Typography>
                                    </Box>
                                }
                            />
                        ))}
                        {isItk && role === 'segmentation' && (
                            <CompatibleViewerLoadMode
                                datasetId={dataset._id!}
                                isAdditionalImage={isAdditionalImage}
                                locked={locked}
                                sceneLayers={sceneLayers}
                                error={error}
                                onLoadModeChange={onLoadModeChange}
                            />
                        )}
                    </Box>
                </Stack>
            )}
        </Box>
    );
}
