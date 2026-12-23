import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    Divider,
    Drawer,
    IconButton,
    LinearProgress,
    MenuItem,
    Stack,
    Tab,
    Tabs,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react';
import { useState } from 'react';
import { formatMetric, type Batch, type MetricGroup } from '@/domains/validation/validationEngine';
import type { ReviewOverlay } from '@/domains/validation/ValidationImageReview.model';
import { useImageReview } from '../hooks/useImageReview';
import ReviewVolume from './ReviewVolume';
import ScoringModeHelp from '../ScoringModeHelp';
export default function ImageReviewDrawer({
    batch,
    imageId,
    group = 'raw',
    teams = [],
    onClose,
}: {
    batch: Batch;
    imageId?: string;
    group?: MetricGroup;
    teams?: Batch[];
    onClose: () => void;
}) {
    const review = useImageReview(batch.id, imageId, group);
    const [expanded, setExpanded] = useState(false);
    const { manifest, selected, images, volumes } = review;
    const index = images.findIndex((image) => image.id === selected?.id);
    const options = teams.filter((team) => team.comparisonKey === batch.comparisonKey);
    if (!options.some((team) => team.id === batch.id)) options.push(batch);
    const error = manifest.error as { response?: { data?: { message?: string } } } | null;
    return (
        <Drawer
            anchor="right"
            open
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: { width: expanded ? '100%' : { xs: '100%', md: 720 }, maxWidth: '100%', overflow: 'hidden' },
                    role: 'dialog',
                    'aria-modal': true,
                    'aria-labelledby': 'image-review-title',
                },
            }}
        >
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                px={{ xs: 2, sm: 3 }}
                py={2}
                sx={{ flexShrink: 0 }}
            >
                <Box>
                    <Typography id="image-review-title" variant="h6">
                        Inspect image
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {manifest.data?.team || batch.team}
                    </Typography>
                </Box>
                <Stack direction="row">
                    <IconButton
                        aria-label={expanded ? 'Compact viewer' : 'Expand viewer'}
                        onClick={() => setExpanded((value) => !value)}
                    >
                        {expanded ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
                    </IconButton>
                    <IconButton aria-label="Close image review" onClick={onClose}>
                        <X size={20} />
                    </IconButton>
                </Stack>
            </Stack>
            <Divider />
            <Stack spacing={2} p={{ xs: 2, sm: 3 }} sx={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
                {manifest.isFetching && <LinearProgress aria-label="Loading image review" />}
                {manifest.isError && (
                    <Alert
                        severity="info"
                        action={
                            <Button size="small" onClick={() => void manifest.refetch()}>
                                Retry
                            </Button>
                        }
                    >
                        {error?.response?.data?.message ||
                            'Image review is unavailable. Try again, or ask an administrator to check that image review is enabled.'}
                    </Alert>
                )}
                {manifest.data && (
                    <>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                            <Typography variant="body2" color="text.secondary">
                                {review.referenceAllowed
                                    ? 'Administrator review · References stay restricted'
                                    : 'Your prediction over the provided microscopy image'}
                            </Typography>
                            {review.referenceAllowed && <Chip label="Admin only" size="small" variant="outlined" />}
                        </Stack>
                        {review.referenceAllowed && options.length > 1 && (
                            <Autocomplete
                                size="small"
                                options={options}
                                getOptionLabel={(team) => team.team}
                                isOptionEqualToValue={(a, b) => a.id === b.id}
                                value={options.find((team) => team.id === review.batchId) || batch}
                                disableClearable
                                onChange={(_, value) => review.setBatchId(value.id)}
                                renderInput={(params) => <TextField {...params} label="Team · same benchmark" />}
                            />
                        )}
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: 'repeat(2, minmax(0, 1fr))',
                                    sm: 'repeat(4, minmax(0, 1fr))',
                                },
                                gap: 1,
                            }}
                        >
                            {(
                                [
                                    ['Subject', 'subject', review.subject, review.setSubject],
                                    ['Stain', 'stain', review.stain, review.setStain],
                                    ['Target', 'target', review.target, review.setTarget],
                                ] as const
                            ).map(([label, key, value, change]) => (
                                <TextField
                                    key={key}
                                    select
                                    fullWidth
                                    size="small"
                                    label={label}
                                    value={value}
                                    onChange={(event) => change(event.target.value)}
                                >
                                    <MenuItem value="all">All</MenuItem>
                                    {[...new Set(manifest.data.images.map((image) => image[key]))]
                                        .sort()
                                        .map((item) => (
                                            <MenuItem key={item} value={item}>
                                                {item}
                                            </MenuItem>
                                        ))}
                                </TextField>
                            ))}
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Order"
                                value={review.sort}
                                onChange={(event) => review.setSort(event.target.value)}
                            >
                                <MenuItem value="image">Image order</MenuItem>
                                <MenuItem value="dice">Lowest Dice first</MenuItem>
                            </TextField>
                        </Box>
                        <Stack direction="row" alignItems="center" gap={1}>
                            <IconButton
                                aria-label="Previous image"
                                disabled={index <= 0}
                                onClick={() => review.setImageId(images[index - 1].id)}
                            >
                                <ChevronLeft size={20} />
                            </IconButton>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Benchmark image"
                                value={selected?.id || ''}
                                onChange={(event) => review.setImageId(event.target.value)}
                            >
                                {images.map((image) => (
                                    <MenuItem key={image.id} value={image.id}>
                                        {image.label} · {image.subject} · {image.stain} · {image.target}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <IconButton
                                aria-label="Next image"
                                disabled={index < 0 || index >= images.length - 1}
                                onClick={() => review.setImageId(images[index + 1].id)}
                            >
                                <ChevronRight size={20} />
                            </IconButton>
                        </Stack>
                        {!images.length && (
                            <Alert severity="info">
                                No images match these filters.
                                <Button
                                    size="small"
                                    onClick={() => {
                                        review.setSubject('all');
                                        review.setStain('all');
                                        review.setTarget('all');
                                    }}
                                >
                                    Clear filters
                                </Button>
                            </Alert>
                        )}
                        {selected && (
                            <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                                {selected.filename} · {index + 1} of {images.length}
                            </Typography>
                        )}
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            flexWrap="wrap"
                            gap={0.5}
                        >
                            <Tabs
                                value={review.group}
                                onChange={(_, value: MetricGroup) => review.setGroup(value)}
                                aria-label="Image scoring mode"
                            >
                                <Tab value="raw" label="Raw" />
                                <Tab value="target_informed_neighbor_corrected" label="Neighbor-corrected" />
                            </Tabs>
                            <ScoringModeHelp compact />
                        </Stack>
                        <Stack direction="row" spacing={3}>
                            {['dice', 'precision', 'recall'].map((metric) => (
                                <Box key={metric}>
                                    <Typography variant="caption" color="text.secondary" textTransform="capitalize">
                                        {metric}
                                    </Typography>
                                    <Typography variant="h6" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                        {formatMetric(selected?.metrics[review.group]?.[metric])}
                                    </Typography>
                                </Box>
                            ))}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            Scores describe the whole image, not the visible slice.{' '}
                            {review.group !== 'raw'
                                ? 'Neighbor-corrected scoring allows local tolerance using the reference. It does not change the prediction displayed here.'
                                : 'The overlay displays the uploaded prediction without correction.'}
                        </Typography>
                        {review.referenceAllowed && (
                            <ToggleButtonGroup
                                exclusive
                                size="small"
                                value={review.overlay}
                                onChange={(_, value: ReviewOverlay | null) => {
                                    if (value) review.setOverlay(value);
                                }}
                                aria-label="Image overlay"
                            >
                                <ToggleButton value="prediction">Prediction</ToggleButton>
                                <ToggleButton value="reference">Reference</ToggleButton>
                                <ToggleButton value="errors">Agreement / errors</ToggleButton>
                            </ToggleButtonGroup>
                        )}
                    </>
                )}
                {volumes.isError && (
                    <Alert
                        severity="warning"
                        action={
                            <Button size="small" onClick={() => void volumes.refetch()}>
                                Retry
                            </Button>
                        }
                    >
                        Image download failed. Try again; if it persists, ask an administrator to check storage and
                        access. This viewer supports up to 128 MiB uncompressed per volume.
                    </Alert>
                )}
                <Box hidden={manifest.isError || volumes.isError || (!manifest.isPending && !selected)}>
                    <ReviewVolume
                        files={volumes.data}
                        mode={review.overlay}
                        imageId={selected?.id || review.imageId || ''}
                    />
                </Box>
            </Stack>
        </Drawer>
    );
}
