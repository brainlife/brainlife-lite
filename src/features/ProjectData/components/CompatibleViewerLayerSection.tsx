import { Box, Checkbox, Chip, FormControlLabel, Stack, Typography } from '@mui/material';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { LayerRole, SceneLayer } from '@/features/ProjectData/compatibleViewerScene';
import { getLayerSectionText } from './CompatibleViewerDialog.helpers';
import CompatibleViewerDatasetOption from './CompatibleViewerDatasetOption';

interface CompatibleViewerLayerSectionProps {
    role: LayerRole;
    isItk: boolean;
    locked: boolean;
    datasets: IDataset[];
    selectedRole: (dataset: IDataset) => LayerRole | undefined;
    chosen: string[];
    availableFiles: SceneLayer[];
    sceneLayers: SceneLayer[];
    isLayerEnabled: (layer: SceneLayer) => boolean;
    additionalImages: Record<string, boolean>;
    showTensorOnStart: boolean;
    error: string;
    onDatasetToggle: (datasetId: string, checked: boolean) => void;
    onFileToggle: (key: string, checked: boolean) => void;
    onLoadModeChange: (datasetId: string, isAdditionalImage: boolean) => void;
    onShowTensorOnStartChange: (checked: boolean) => void;
}

export default function CompatibleViewerLayerSection({
    role,
    isItk,
    locked,
    datasets,
    selectedRole,
    chosen,
    availableFiles,
    sceneLayers,
    isLayerEnabled,
    additionalImages,
    showTensorOnStart,
    error,
    onDatasetToggle,
    onFileToggle,
    onLoadModeChange,
    onShowTensorOnStartChange,
}: CompatibleViewerLayerSectionProps) {
    const text = getLayerSectionText(role, isItk);
    const roleDatasets = datasets.filter((dataset) => selectedRole(dataset) === role);

    return (
        <Box
            component="section"
            aria-labelledby={`combo-${role}-heading`}
            sx={{
                minWidth: 0,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                p: 2.5,
            }}
        >
            <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography id={`combo-${role}-heading`} variant="subtitle1" fontWeight={700}>
                    {text.heading}
                </Typography>
                <Chip
                    size="small"
                    variant="outlined"
                    label={`${sceneLayers.filter((layer) => layer.role === role).length} selected`}
                />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {text.description}
            </Typography>
            <Stack spacing={1} sx={{ maxHeight: { md: 420 }, overflowY: 'auto', pr: 0.5, mt: 2 }}>
                {roleDatasets.map((dataset) => (
                    <CompatibleViewerDatasetOption
                        key={dataset._id}
                        dataset={dataset}
                        role={role}
                        isItk={isItk}
                        isChosen={chosen.includes(dataset._id!)}
                        locked={locked}
                        files={availableFiles.filter((file) => file.datasetId === dataset._id)}
                        sceneLayers={sceneLayers}
                        isLayerEnabled={isLayerEnabled}
                        isAdditionalImage={!!additionalImages[dataset._id!]}
                        error={error}
                        onDatasetToggle={onDatasetToggle}
                        onFileToggle={onFileToggle}
                        onLoadModeChange={onLoadModeChange}
                    />
                ))}
                {roleDatasets.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        No {text.emptyLabel} datasets found for this subject.
                    </Typography>
                )}
            </Stack>
            {!isItk && role === 'overlay' && sceneLayers.some((layer) => layer.role === 'overlay') && (
                <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="subtitle2">Image overlay on launch</Typography>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={showTensorOnStart}
                                disabled={locked}
                                onChange={(_, checked) => onShowTensorOnStartChange(checked)}
                            />
                        }
                        label="Load image overlay on launch"
                    />
                    <Typography variant="body2" color="text.secondary">
                        Show the first selected image when MrView opens. Other images stay hidden until you turn them
                        on.
                    </Typography>
                </Box>
            )}
        </Box>
    );
}
