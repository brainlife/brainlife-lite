import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Stack,
    TextField,
    Typography,
    ToggleButton,
    ToggleButtonGroup,
} from '@mui/material';
import { Check, ChevronDown, Layers } from 'lucide-react';
import api from '@/app/axios.config';
import { isAxiosError } from 'axios';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { projectQueries } from '@/domains/project/projectQueries';
import { stopReviewTask } from '@/features/CompetitionReview/launchReview';
import { launchCombo } from '@/features/ProjectData/compatibleViewerLaunch';
import {
    COMBO_TYPES,
    isBaseCandidate,
    ITKSNAP_TYPES,
    ComboViewer,
    viewerName,
    datasetLabel,
    datatypeName,
    layerFiles,
    layerKey,
    MrViewScene,
    roleFor,
    selectionError,
    subjectKey,
    validateScene,
    sceneSize,
    formatBytes,
    WorkerPreflight,
} from '@/features/ProjectData/compatibleViewerScene';

export default function CompatibleViewerDialog({
    projectId,
    initialDatasets,
    onClose,
    viewer = 'mrview',
}: {
    viewer?: ComboViewer;
    projectId: string;
    initialDatasets: IDataset[];
    onClose: () => void;
}) {
    const name = viewerName(viewer);
    const isItk = viewer === 'itksnap';
    const layerSections = isItk ? (['overlay', 'segmentation'] as const) : (['overlay', 'tract', 'odf'] as const);
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const group = subjectKey(initialDatasets[0] || {});
    const [chosen, setChosen] = useState(initialDatasets.map((dataset) => dataset._id!));
    const [base, setBase] = useState(
        (
            initialDatasets.find((dataset) => ['anat/t1w', 'neuro/anat/t1w'].includes(datatypeName(dataset))) ||
            initialDatasets.find((dataset) => roleFor(dataset, viewer) === 'base') ||
            initialDatasets.find((dataset) => isBaseCandidate(dataset, viewer))
        )?._id || ''
    );
    const [showTensorOnStart, setShowTensorOnStart] = useState(
        initialDatasets.some((dataset) => roleFor(dataset, viewer) === 'overlay') ||
            initialDatasets.filter((dataset) => roleFor(dataset, viewer) === 'base').length > 1
    );
    const [additionalImages, setAdditionalImages] = useState<Record<string, boolean>>({});
    const [fileChoices, setFileChoices] = useState<Record<string, boolean>>({});
    const [busy, setBusy] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [taskId, setTaskId] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const [compatibilityWarnings, setCompatibilityWarnings] = useState<string[]>([]);
    const [progress, setProgress] = useState('');
    const controller = useRef<AbortController>();
    const locked = busy || stopping || !!taskId;
    useEffect(() => () => controller.current?.abort(), []);

    const related = useQuery({
        queryKey: ['combo-datasets', viewer, projectId, group],
        queryFn: async ({ signal }) => {
            const subject = group;
            const datasets: IDataset[] = [];
            let count = Infinity;
            while (datasets.length < count) {
                const { data } = await api.get<{ datasets: IDataset[]; count: number }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset`,
                    {
                        signal,
                        params: {
                            find: JSON.stringify({ project: projectId, removed: false, 'meta.subject': subject }),
                            populate: JSON.stringify([{ path: 'datatype' }]),
                            select: '_id datatype tags datatype_tags desc meta status storage storage_config project removed',
                            sort: '_id',
                            limit: 100,
                            skip: datasets.length,
                        },
                    }
                );
                if (!data.datasets.length) break;
                datasets.push(...data.datasets);
                count = data.count;
            }
            return datasets.filter((dataset) => (isItk ? ITKSNAP_TYPES : COMBO_TYPES).includes(datatypeName(dataset)));
        },
        enabled: !!group,
    });
    const datasets = useMemo(
        () => [
            ...new Map([...initialDatasets, ...(related.data || [])].map((dataset) => [dataset._id, dataset])).values(),
        ],
        [initialDatasets, related.data]
    );
    const current = datasets.filter((dataset) => subjectKey(dataset) === group);
    const selectedRole = (dataset: IDataset) => roleFor(dataset, viewer, base);
    const selected = current.filter(
        (dataset) => roleFor(dataset, viewer) && (dataset._id === base || chosen.includes(dataset._id!))
    );
    // Cache inventories per dataset, rather than a role-filtered snapshot of the whole selection.
    // Newly selected datasets load independently; datatype metadata can arrive separately.
    const inventories = useQueries({
        queries: selected.map((dataset) => ({
            queryKey: ['combo-file-inventory', projectId, dataset._id, dataset.storage],
            queryFn: async ({ signal }: { signal: AbortSignal }) => {
                if (!['s3fs', 's3fs-embargo', 'copy'].includes(dataset.storage || '')) return null;
                const { data } = await api.get<{ files: { name: string; size?: number }[] }>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${encodeURIComponent(dataset._id!)}/mrview-files`,
                    { signal, params: { projectId } }
                );
                return data.files;
            },
            placeholderData: undefined,
        })),
    });
    const files = {
        isPending: inventories.some((query) => query.isPending),
        isFetching: inventories.some((query) => query.isFetching),
        isError: inventories.some((query) => query.isError),
        error: inventories.find((query) => query.isError)?.error,
        refetch: () => Promise.all(inventories.map((query) => query.refetch())),
    };
    const availableFiles = selected.flatMap((dataset, index) => {
        const query = inventories[index];
        return query.isSuccess ? layerFiles(dataset, query.data ?? undefined, viewer, base) : [];
    });
    const enabled = (layer: (typeof availableFiles)[number]) =>
        fileChoices[layerKey(layer)] ??
        (layer.role === 'base'
            ? availableFiles.find((item) => item.role === 'base') === layer
            : layer.role === 'segmentation' ||
              !['tensor', 'neuro/tensor'].includes(
                  datatypeName(selected.find((dataset) => dataset._id === layer.datasetId)!)
              ) ||
              layer.role === 'tract' ||
              /(^|[/_.-])fa[_.-]/i.test(layer.path));
    const scene: MrViewScene = {
        version: 1,
        layers: availableFiles
            .filter(enabled)
            .map((layer) =>
                isItk && layer.role === 'segmentation' && additionalImages[layer.datasetId]
                    ? { ...layer, role: 'overlay' as const }
                    : layer
            ),
        showTensorOnStart,
    };
    const size = sceneSize(scene.layers);
    const worker = useQuery<WorkerPreflight | null>({
        queryKey: ['mrview-preflight', taskId],
        enabled: !!taskId,
        retry: false,
        refetchInterval: (query) => (query.state.data?.state === 'ready' || query.state.error ? false : 3000),
        queryFn: async ({ signal }): Promise<WorkerPreflight | null> => {
            try {
                return (
                    await api.get<WorkerPreflight>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${encodeURIComponent(taskId)}/mrview-preflight.json`,
                        { signal }
                    )
                ).data;
            } catch (reason) {
                if (
                    isAxiosError(reason) &&
                    ([404, 409, 503].includes(reason.response?.status || 0) ||
                        (reason.response?.status === 500 &&
                            /ENOENT|no such file/i.test(JSON.stringify(reason.response.data))))
                )
                    return null;
                throw reason;
            }
        },
    });
    let problem =
        new Set(initialDatasets.map(subjectKey)).size !== 1
            ? 'Choose datasets from exactly one subject.'
            : initialDatasets.some((dataset) => !roleFor(dataset, viewer))
              ? isItk
                  ? 'Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.'
                  : 'Choose anat/t1w, dwi, tensor, track/tck, tcks, and csd datasets only.'
              : selectionError(selected, viewer);
    if (!problem && !files.isPending && !files.isFetching && !files.isError) {
        const missing = selected.filter((dataset) => !availableFiles.some((file) => file.datasetId === dataset._id));
        if (missing.length)
            problem = `No supported image files were found in: ${missing.map((dataset) => `${datasetLabel(dataset)} (${dataset._id})`).join(', ')}. Try refreshing the file list or deselect these datasets.`;
        else
            try {
                validateScene(scene, viewer);
            } catch (reason) {
                problem = (reason as Error).message;
            }
    }
    const launch = async () => {
        if (locked || problem || !project) return;
        setBusy(true);
        setError('');
        setCompatibilityWarnings([]);
        const current = new AbortController();
        controller.current = current;
        try {
            const result = await launchCombo({
                projectId,
                viewer,
                scene,
                signal: current.signal,
                onProgress: setProgress,
                onWarnings: setCompatibilityWarnings,
                onTask: setTaskId,
            });
            setUrl(result.url);
            setProgress('');
        } catch (reason) {
            if (!current.signal.aborted) setError(reason instanceof Error ? reason.message : `Unable to open ${name}.`);
        } finally {
            setBusy(false);
        }
    };
    const stop = async () => {
        if (!taskId || stopping) return;
        controller.current?.abort();
        setStopping(true);
        setError('');
        try {
            await stopReviewTask(taskId);
            setTaskId('');
            setUrl('');
            setProgress('Session stopped.');
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to stop the session.');
        } finally {
            setStopping(false);
        }
    };
    const close = () => {
        if (!locked) onClose();
    };
    const toggleFile = (key: string, value: boolean) => setFileChoices((previous) => ({ ...previous, [key]: value }));

    return (
        <Dialog
            open
            onClose={close}
            fullWidth
            fullScreen={!!url}
            maxWidth="lg"
            aria-labelledby="combo-title"
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: url
                        ? { bgcolor: 'background.default' }
                        : { maxWidth: 1120, borderRadius: 3, bgcolor: 'background.default' },
                },
            }}
        >
            <DialogTitle id="combo-title" sx={url ? { py: 1, px: 2 } : { px: { xs: 2, sm: 3 }, pt: 3, pb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                        sx={{ display: 'flex', p: 1, borderRadius: 2, bgcolor: 'action.hover', color: 'primary.main' }}
                    >
                        <Layers size={22} />
                    </Box>
                    <span>{url ? `${name} workspace` : `Set up ${name}`}</span>
                    {url && <Chip size="small" label={name} />}
                    {url && (
                        <Button href={url} target="_blank" rel="noopener noreferrer" sx={{ ml: 'auto !important' }}>
                            Open in new tab
                        </Button>
                    )}
                </Stack>
                {!url && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {isItk
                            ? 'Choose a base image, additional images, and masks or parcellations for one subject. Segmentation geometry is checked before launch; possible mismatches show warnings and do not block the viewer.'
                            : 'Choose the background image, scalar maps, CSD, and tracks for one subject’s workspace.'}
                    </Typography>
                )}
            </DialogTitle>
            <DialogContent
                dividers
                sx={
                    url
                        ? { p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }
                        : { p: { xs: 2, sm: 3 }, bgcolor: 'background.default' }
                }
            >
                {!url && (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
                            gap: 2,
                            alignItems: 'start',
                            '& > *': { gridColumn: '1 / -1' },
                            '& > section': { gridColumn: { xs: '1 / -1', md: 'span 1' } },
                        }}
                    >
                        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                            <Chip
                                label={`Subject ${group || 'missing'}`}
                                sx={{ bgcolor: 'background.paper', fontWeight: 600 }}
                            />
                            <Chip
                                label={`${formatBytes(size.bytes)} selected${size.unknown ? ` + ${size.unknown} unknown sizes` : ''}`}
                                variant="outlined"
                            />
                        </Stack>
                        {size.bytes >= 2 * 1024 ** 3 && (
                            <Alert severity="warning">
                                Large selection: {formatBytes(size.bytes)}. This selection may be slow to display. Try
                                opening fewer files at once.
                            </Alert>
                        )}
                        {size.unknown > 0 && (
                            <Alert severity="info">
                                Some file sizes are unavailable. Exact sizes will be verified before preparing files.
                            </Alert>
                        )}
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
                                {isItk
                                    ? 'Choose a T1w or DWI image.'
                                    : 'Choose a T1w, DWI, or tensor scalar image (such as FA).'}{' '}
                                DWI opens as a full series; use the viewer’s volume controls. The first volume is not
                                necessarily b=0.
                            </Typography>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Base dataset"
                                value={base}
                                disabled={locked}
                                onChange={(event) => {
                                    setBase(event.target.value);
                                    setFileChoices({});
                                }}
                            >
                                <MenuItem value="">Choose a base image</MenuItem>
                                {current
                                    .filter((dataset) => isBaseCandidate(dataset, viewer))
                                    .map((dataset) => (
                                        <MenuItem key={dataset._id} value={dataset._id}>
                                            {datasetLabel(dataset)} · Dataset ID: {dataset._id}
                                        </MenuItem>
                                    ))}
                            </TextField>
                            {availableFiles.filter((file) => file.role === 'base').length === 1 && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                                    {availableFiles.find((file) => file.role === 'base')!.path} ·{' '}
                                    {availableFiles.find((file) => file.role === 'base')!.size == null
                                        ? 'Size unavailable'
                                        : formatBytes(availableFiles.find((file) => file.role === 'base')!.size!)}
                                </Typography>
                            )}
                            {availableFiles.filter((file) => file.role === 'base').length > 1 && (
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    sx={{ mt: 1 }}
                                    label="Base image file"
                                    value={layerKey(
                                        scene.layers.find((file) => file.role === 'base') || availableFiles[0]
                                    )}
                                    disabled={locked}
                                    onChange={(event) =>
                                        setFileChoices((previous) => ({
                                            ...previous,
                                            ...Object.fromEntries(
                                                availableFiles
                                                    .filter((file) => file.role === 'base')
                                                    .map((file) => [
                                                        layerKey(file),
                                                        layerKey(file) === event.target.value,
                                                    ])
                                            ),
                                        }))
                                    }
                                >
                                    {availableFiles
                                        .filter((file) => file.role === 'base')
                                        .map((file) => (
                                            <MenuItem key={layerKey(file)} value={layerKey(file)}>
                                                {file.path} ·{' '}
                                                {file.size == null ? 'Size unavailable' : formatBytes(file.size)}
                                            </MenuItem>
                                        ))}
                                </TextField>
                            )}
                        </Box>
                        {layerSections.map((role) => (
                            <Box
                                key={role}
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
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    spacing={1}
                                    sx={{ mb: 0.5 }}
                                >
                                    <Typography id={`combo-${role}-heading`} variant="subtitle1" fontWeight={700}>
                                        {role === 'overlay'
                                            ? isItk
                                                ? 'Additional images'
                                                : 'Additional images'
                                            : isItk
                                              ? 'Masks and parcellations'
                                              : role === 'odf'
                                                ? 'CSD fiber orientations'
                                                : 'Tractography'}
                                    </Typography>
                                    <Chip
                                        size="small"
                                        variant="outlined"
                                        label={`${scene.layers.filter((layer) => layer.role === role).length} selected`}
                                    />
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {role === 'overlay'
                                        ? 'Select a dataset, then choose the images to load.'
                                        : isItk
                                          ? 'Choose how to open each mask or parcellation. Segmentation is selected by default.'
                                          : role === 'odf'
                                            ? 'Select CSD lmax files to display as spherical-harmonic ODFs over the background image.'
                                            : 'Select the bundles you want to explore alongside the anatomy.'}
                                </Typography>
                                <Stack spacing={1} sx={{ maxHeight: { md: 420 }, overflowY: 'auto', pr: 0.5, mt: 2 }}>
                                    {current
                                        .filter((dataset) => selectedRole(dataset) === role)
                                        .map((dataset) => (
                                            <Box
                                                key={dataset._id}
                                                sx={{
                                                    border: '1px solid',
                                                    borderColor: chosen.includes(dataset._id!)
                                                        ? 'primary.main'
                                                        : 'divider',
                                                    bgcolor: chosen.includes(dataset._id!)
                                                        ? 'action.hover'
                                                        : 'background.paper',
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
                                                            checked={chosen.includes(dataset._id!)}
                                                            onChange={(_, checked) =>
                                                                setChosen((previous) =>
                                                                    checked
                                                                        ? [...previous, dataset._id!]
                                                                        : previous.filter((id) => id !== dataset._id)
                                                                )
                                                            }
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
                                                                {dataset.meta?.session
                                                                    ? `Session ${dataset.meta.session} · `
                                                                    : ''}
                                                                Dataset ID: {dataset._id}
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                                {chosen.includes(dataset._id!) && (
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
                                                            {availableFiles
                                                                .filter((file) => file.datasetId === dataset._id)
                                                                .map((file) => (
                                                                    <FormControlLabel
                                                                        key={layerKey(file)}
                                                                        sx={{
                                                                            m: 0,
                                                                            px: 1,
                                                                            py: 0.25,
                                                                            border:
                                                                                isItk && role === 'segmentation'
                                                                                    ? 'none'
                                                                                    : '1px solid',
                                                                            borderColor: 'divider',
                                                                            borderRadius: 1,
                                                                            bgcolor:
                                                                                isItk && role === 'segmentation'
                                                                                    ? 'transparent'
                                                                                    : enabled(file)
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
                                                                                checked={enabled(file)}
                                                                                onChange={(_, checked) =>
                                                                                    toggleFile(layerKey(file), checked)
                                                                                }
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
                                                                                <Typography
                                                                                    variant="caption"
                                                                                    color="text.secondary"
                                                                                    sx={{ flexShrink: 0 }}
                                                                                >
                                                                                    {file.size == null
                                                                                        ? 'Size unavailable'
                                                                                        : formatBytes(file.size)}
                                                                                </Typography>
                                                                            </Box>
                                                                        }
                                                                    />
                                                                ))}
                                                            {isItk && role === 'segmentation' && (
                                                                <Stack spacing={0.75} sx={{ px: 1, pb: 1, pt: 0.5 }}>
                                                                    <Typography
                                                                        variant="caption"
                                                                        id={`load-mode-${dataset._id}`}
                                                                    >
                                                                        Open selected files as
                                                                    </Typography>
                                                                    <ToggleButtonGroup
                                                                        exclusive
                                                                        size="small"
                                                                        disabled={locked}
                                                                        aria-labelledby={`load-mode-${dataset._id}`}
                                                                        value={
                                                                            additionalImages[dataset._id!]
                                                                                ? 'overlay'
                                                                                : 'segmentation'
                                                                        }
                                                                        onChange={(_, value) => {
                                                                            if (!value) return;
                                                                            setAdditionalImages((previous) => ({
                                                                                ...previous,
                                                                                [dataset._id!]: value === 'overlay',
                                                                            }));
                                                                            setError('');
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
                                                                                style={{
                                                                                    visibility: additionalImages[
                                                                                        dataset._id!
                                                                                    ]
                                                                                        ? 'hidden'
                                                                                        : 'visible',
                                                                                }}
                                                                            />
                                                                            Segmentation
                                                                        </ToggleButton>
                                                                        <ToggleButton value="overlay">
                                                                            <Check
                                                                                size={14}
                                                                                aria-hidden="true"
                                                                                style={{
                                                                                    visibility: additionalImages[
                                                                                        dataset._id!
                                                                                    ]
                                                                                        ? 'visible'
                                                                                        : 'hidden',
                                                                                }}
                                                                            />
                                                                            Additional image
                                                                        </ToggleButton>
                                                                    </ToggleButtonGroup>
                                                                    <Typography
                                                                        variant="caption"
                                                                        color="text.secondary"
                                                                    >
                                                                        {additionalImages[dataset._id!]
                                                                            ? 'View as an image layer rather than editable labels.'
                                                                            : 'Editable labels over the base image.'}
                                                                    </Typography>
                                                                    {scene.layers.some(
                                                                        (layer) =>
                                                                            layer.datasetId === dataset._id &&
                                                                            layer.role === 'segmentation' &&
                                                                            error.startsWith(
                                                                                `Cannot load segmentation “${layer.label}”`
                                                                            )
                                                                    ) && (
                                                                        <Alert severity="error" sx={{ mt: 1 }}>
                                                                            {error}
                                                                            <Typography variant="body2" sx={{ mt: 1 }}>
                                                                                To view this file as an image layer,
                                                                                choose Additional image. This does not
                                                                                register or align the images.
                                                                            </Typography>
                                                                        </Alert>
                                                                    )}
                                                                </Stack>
                                                            )}
                                                        </Box>
                                                    </Stack>
                                                )}
                                            </Box>
                                        ))}
                                    {!current.some((dataset) => selectedRole(dataset) === role) && (
                                        <Typography variant="body2" color="text.secondary">
                                            No{' '}
                                            {role === 'overlay'
                                                ? isItk
                                                    ? 'additional image'
                                                    : 'tensor'
                                                : isItk
                                                  ? 'segmentation'
                                                  : role === 'odf'
                                                    ? 'CSD'
                                                    : 'tract'}{' '}
                                            datasets found for this subject.
                                        </Typography>
                                    )}
                                </Stack>
                                {!isItk &&
                                    role === 'overlay' &&
                                    scene.layers.some((layer) => layer.role === 'overlay') && (
                                        <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                                            <Typography variant="subtitle2">Image overlay on launch</Typography>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={showTensorOnStart}
                                                        disabled={locked}
                                                        onChange={(_, checked) => setShowTensorOnStart(checked)}
                                                    />
                                                }
                                                label="Load image overlay on launch"
                                            />
                                            <Typography variant="body2" color="text.secondary">
                                                Show the first selected image when MrView opens. Other images stay
                                                hidden until you turn them on.
                                            </Typography>
                                        </Box>
                                    )}
                            </Box>
                        ))}
                        {(related.isFetching || files.isFetching) && (
                            <Stack direction="row" spacing={1}>
                                <CircularProgress size={18} />
                                <Typography role="status" variant="body2">
                                    Finding datasets and files…
                                </Typography>
                            </Stack>
                        )}
                        {related.isError && (
                            <Alert
                                severity="error"
                                action={<Button onClick={() => void related.refetch()}>Retry</Button>}
                            >
                                Could not load related project datasets.
                            </Alert>
                        )}
                        {files.isError && (
                            <Alert
                                severity="error"
                                action={<Button onClick={() => void files.refetch()}>Retry</Button>}
                            >
                                {isAxiosError(files.error) && typeof files.error.response?.data?.message === 'string'
                                    ? files.error.response.data.message
                                    : 'Could not read the selected dataset files.'}
                            </Alert>
                        )}
                        <Alert severity="info">
                            All selected files must already share the same spatial coordinates. Matching subjects does
                            not verify registration, especially across sessions.
                        </Alert>
                        {!!problem && (
                            <Alert
                                severity="warning"
                                action={
                                    problem.startsWith('No supported image files') ? (
                                        <Button disabled={files.isFetching} onClick={() => void files.refetch()}>
                                            Refresh files
                                        </Button>
                                    ) : undefined
                                }
                            >
                                {problem}
                            </Alert>
                        )}
                    </Box>
                )}
                {!!compatibilityWarnings.length && (
                    <Box sx={{ flexShrink: 0, maxHeight: '20vh', overflow: 'auto', my: 1 }}>
                        {compatibilityWarnings.map((warning) => (
                            <Alert key={warning} severity="warning" sx={{ mb: 1 }}>
                                {warning}
                            </Alert>
                        ))}
                    </Box>
                )}
                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
                {!!progress && (
                    <Typography role="status" variant="body2" sx={{ my: 1 }}>
                        {progress}
                    </Typography>
                )}
                {worker.data && (
                    <Box sx={url ? { flexShrink: 0, maxHeight: '25vh', overflow: 'auto' } : { my: 2 }}>
                        <Accordion disableGutters elevation={0} slotProps={{ transition: { unmountOnExit: true } }}>
                            <AccordionSummary
                                expandIcon={<ChevronDown size={18} />}
                                aria-controls="combo-session-details"
                                id="combo-session-details-heading"
                            >
                                <Typography variant="subtitle2">Session details</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {formatBytes(worker.data.availableMemoryBytes)} available memory ·{' '}
                                    {formatBytes(worker.data.diskAvailableBytes)} available temporary storage
                                </Typography>
                                <Typography variant="body2">
                                    {formatBytes(worker.data.mountedBytes)} accessed directly ·{' '}
                                    {formatBytes(worker.data.cachedBytes)} already downloaded ·{' '}
                                    {formatBytes(worker.data.downloadBytes)} to download
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        {worker.data.warnings.map((warning) => (
                            <Alert key={warning} severity="warning" sx={{ mt: 1 }}>
                                {warning}
                            </Alert>
                        ))}
                    </Box>
                )}
                {url && (
                    <Box
                        component="iframe"
                        title={`Combined ${name} desktop`}
                        src={url}
                        allow="fullscreen"
                        allowFullScreen
                        sx={{ width: '100%', flex: '1 1 0', minHeight: 0, border: 0, display: 'block' }}
                    />
                )}
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: url ? 0.5 : 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>
                    {url
                        ? `Toggle layers inside ${name}.`
                        : `${
                              isItk
                                  ? (['base', 'overlay', 'segmentation'] as const)
                                        .map((role) => {
                                            const count = scene.layers.filter((layer) => layer.role === role).length;
                                            const label =
                                                role === 'base'
                                                    ? 'base image'
                                                    : role === 'overlay'
                                                      ? 'additional image'
                                                      : 'segmentation';
                                            return `${count} ${label}${count === 1 ? '' : 's'}`;
                                        })
                                        .join(' · ')
                                  : `${scene.layers.filter((layer) => layer.role !== 'base').length} images, CSD files, and tracts`
                          } · ${formatBytes(size.bytes)}${size.unknown ? ' + unknown sizes' : ''}`}{' '}
                    Sessions last up to one hour.
                </Typography>
                {taskId && (
                    <Button onClick={() => void stop()} disabled={stopping}>
                        {stopping ? 'Stopping…' : 'Stop session'}
                    </Button>
                )}
                <Button onClick={close} disabled={locked}>
                    Close
                </Button>
                {!url && (
                    <Button
                        variant="contained"
                        startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <Layers size={16} />}
                        onClick={() => void launch()}
                        disabled={
                            locked || !!problem || !project || files.isPending || files.isFetching || files.isError
                        }
                    >
                        {busy ? `Starting ${name}…` : `Open in ${name}`}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
