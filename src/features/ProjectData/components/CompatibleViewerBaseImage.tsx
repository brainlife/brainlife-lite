import { Box, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { IDataset } from '@/domains/dataset/Dataset.model';
import {
    ComboViewer,
    datasetLabel,
    formatBytes,
    isBaseCandidate,
    layerKey,
    SceneLayer,
} from '@/features/ProjectData/compatibleViewerScene';

interface CompatibleViewerBaseImageProps {
    viewer: ComboViewer;
    base: string;
    locked: boolean;
    datasets: IDataset[];
    availableFiles: SceneLayer[];
    sceneLayers: SceneLayer[];
    onBaseChange: (datasetId: string) => void;
    onBaseFileChange: (key: string) => void;
}

export default function CompatibleViewerBaseImage({
    viewer,
    base,
    locked,
    datasets,
    availableFiles,
    sceneLayers,
    onBaseChange,
    onBaseFileChange,
}: CompatibleViewerBaseImageProps) {
    const isItk = viewer === 'itksnap';
    const baseFiles = availableFiles.filter((file) => file.role === 'base');

    return (
        <Box
            sx={{
                p: 2.5,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
            }}
        >
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                    Base image
                </Typography>
                <Chip size="small" label="Required" variant="outlined" />
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {isItk ? 'Choose a T1w or DWI image.' : 'Choose a T1w, DWI, or tensor scalar image (such as FA).'} DWI
                opens as a full series; use the viewer’s volume controls. The first volume is not necessarily b=0.
            </Typography>
            <TextField
                select
                fullWidth
                size="small"
                label="Base dataset"
                value={base}
                disabled={locked}
                onChange={(event) => onBaseChange(event.target.value)}
            >
                <MenuItem value="">Choose a base image</MenuItem>
                {datasets
                    .filter((dataset) => isBaseCandidate(dataset, viewer))
                    .map((dataset) => (
                        <MenuItem key={dataset._id} value={dataset._id}>
                            {datasetLabel(dataset)} · Dataset ID: {dataset._id}
                        </MenuItem>
                    ))}
            </TextField>
            {baseFiles.length === 1 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    {baseFiles[0].path} ·{' '}
                    {baseFiles[0].size == null ? 'Size unavailable' : formatBytes(baseFiles[0].size)}
                </Typography>
            )}
            {baseFiles.length > 1 && (
                <TextField
                    select
                    fullWidth
                    size="small"
                    sx={{ mt: 1 }}
                    label="Base image file"
                    value={layerKey(sceneLayers.find((file) => file.role === 'base') || availableFiles[0])}
                    disabled={locked}
                    onChange={(event) => onBaseFileChange(event.target.value)}
                >
                    {baseFiles.map((file) => (
                        <MenuItem key={layerKey(file)} value={layerKey(file)}>
                            {file.path} · {file.size == null ? 'Size unavailable' : formatBytes(file.size)}
                        </MenuItem>
                    ))}
                </TextField>
            )}
        </Box>
    );
}
