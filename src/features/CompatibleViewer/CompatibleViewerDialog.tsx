import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
} from '@mui/material';
import { ChevronDown, Layers } from 'lucide-react';
import api from '@/axios.config';
import axios from 'axios';
import { IDataset } from '@/models/Dataset.model';
import { projectQueries } from '@/hooks/projectQueries';
import { stopReviewTask } from '@/features/CompetitionReview/launchReview';
import { launchCombo } from './launch';
import {
    COMBO_TYPES,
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
} from './scene';

export default function CompatibleViewerDialog({
    projectId,
    initialDatasets,
    onClose,
}: {
    projectId: string;
    initialDatasets: IDataset[];
    onClose: () => void;
}) {
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const group = subjectKey(initialDatasets[0] || {});
    const [chosen, setChosen] = useState(initialDatasets.map((dataset) => dataset._id!));
    const [base, setBase] = useState(initialDatasets.find((dataset) => roleFor(dataset) === 'base')?._id || '');
    const [showTensorOnStart, setShowTensorOnStart] = useState(
        initialDatasets.some((dataset) => roleFor(dataset) === 'overlay')
    );
    const [fileChoices, setFileChoices] = useState<Record<string, boolean>>({});
    const [busy, setBusy] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [taskId, setTaskId] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');
    const [progress, setProgress] = useState('');
    const controller = useRef<AbortController>();
    const locked = busy || stopping || !!taskId;
    useEffect(() => () => controller.current?.abort(), []);

    const related = useQuery({
        queryKey: ['mrview-combo-datasets', projectId, group],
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
            return datasets.filter((dataset) => COMBO_TYPES.includes(datatypeName(dataset)));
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
    const selected = current.filter(
        (dataset) =>
            roleFor(dataset) && (roleFor(dataset) === 'base' ? dataset._id === base : chosen.includes(dataset._id!))
    );
    const selectedKey = selected
        .map((dataset) => dataset._id)
        .sort()
        .join(',');
    const files = useQuery({
        queryKey: ['mrview-combo-files', projectId, selectedKey],
        queryFn: async ({ signal }) =>
            (
                await Promise.all(
                    selected.map(async (dataset) => {
                        if (!['s3fs', 's3fs-embargo', 'copy'].includes(dataset.storage || ''))
                            return layerFiles(dataset);
                        const { data } = await api.get<{ files: { name: string; size?: number }[] }>(
                            `${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/${encodeURIComponent(dataset._id!)}/mrview-files`,
                            { signal, params: { projectId } }
                        );
                        return layerFiles(dataset, data.files);
                    })
                )
            ).flat(),
        enabled: selected.length > 0,
    });
    const availableFiles = files.data || [];
    const enabled = (layer: (typeof availableFiles)[number]) =>
        fileChoices[layerKey(layer)] ??
        (layer.role === 'base'
            ? availableFiles.find((item) => item.role === 'base') === layer
            : layer.role === 'tract' || /(^|[/_.-])fa[_.-]/i.test(layer.path));
    const scene: MrViewScene = { version: 1, layers: availableFiles.filter(enabled), showTensorOnStart };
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
                    axios.isAxiosError(reason) &&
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
            : initialDatasets.some((dataset) => !roleFor(dataset))
              ? 'Choose anat/t1w, tensor, and track/tck datasets only.'
              : selectionError(selected);
    if (!problem && !files.isPending) {
        if (selected.some((dataset) => !availableFiles.some((file) => file.datasetId === dataset._id)))
            problem = 'A selected dataset has no supported files. Deselect it or check its datatype file definitions.';
        else
            try {
                validateScene(scene);
            } catch (reason) {
                problem = (reason as Error).message;
            }
    }
    const launch = async () => {
        if (locked || problem || !project) return;
        setBusy(true);
        setError('');
        const current = new AbortController();
        controller.current = current;
        try {
            const result = await launchCombo({
                projectId,
                scene,
                signal: current.signal,
                onProgress: setProgress,
                onTask: setTaskId,
            });
            setUrl(result.url);
            setProgress('MrView is ready.');
        } catch (reason) {
            if (!current.signal.aborted) setError(reason instanceof Error ? reason.message : 'Unable to open MrView.');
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
        <Dialog open onClose={close} fullWidth maxWidth={url ? 'xl' : 'md'} aria-labelledby="combo-title">
            <DialogTitle id="combo-title">
                <Stack direction="row" spacing={1} alignItems="center">
                    <Layers size={22} />
                    <span>Visualize together</span>
                    <Chip size="small" label="MrView" />
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                {!url && (
                    <Stack spacing={2.5}>
                        <Typography color="text.secondary">
                            Build one view with a T1w base, tensor maps, and tractography.
                        </Typography>
                        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                            <Chip label={`Subject ${group || 'missing'}`} />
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
                        <Box>
                            <Typography variant="subtitle1" fontWeight={600}>
                                1. Base image
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Choose one anatomical T1w image.
                            </Typography>
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="T1w dataset"
                                value={base}
                                disabled={locked}
                                onChange={(event) => setBase(event.target.value)}
                            >
                                <MenuItem value="">Choose a base image</MenuItem>
                                {current
                                    .filter((dataset) => roleFor(dataset) === 'base')
                                    .map((dataset) => (
                                        <MenuItem key={dataset._id} value={dataset._id}>
                                            {datasetLabel(dataset)} · {dataset._id?.slice(-8)}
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
                        {(['overlay', 'tract'] as const).map((role, index) => (
                            <Box key={role}>
                                <Typography variant="subtitle1" fontWeight={600}>
                                    {index + 2}. {role === 'overlay' ? 'Tensor maps' : 'Tractography'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {role === 'overlay'
                                        ? 'Optional: add tensor datasets and choose maps to make available in MrView. FA is selected when you add a dataset.'
                                        : 'Add one or more tract datasets. Annotations and a unique ID distinguish each file in MrView.'}
                                </Typography>
                                <Stack spacing={1}>
                                    {current
                                        .filter((dataset) => roleFor(dataset) === role)
                                        .map((dataset) => (
                                            <Box
                                                key={dataset._id}
                                                sx={{
                                                    border: '1px solid',
                                                    borderColor: 'divider',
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
                                                            <Typography variant="caption" color="text.secondary">
                                                                {datatypeName(dataset)} ·{' '}
                                                                {dataset.meta?.session
                                                                    ? `Session ${dataset.meta.session} · `
                                                                    : ''}
                                                                {dataset._id?.slice(-8)}
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                                {chosen.includes(dataset._id!) && (
                                                    <Stack spacing={0.75} sx={{ pl: { xs: 1, sm: 4.5 }, pb: 1 }}>
                                                        {role === 'overlay' && (
                                                            <Typography variant="caption" color="text.secondary">
                                                                Maps to load
                                                            </Typography>
                                                        )}
                                                        {availableFiles
                                                            .filter((file) => file.datasetId === dataset._id)
                                                            .map((file) => (
                                                                <FormControlLabel
                                                                    key={layerKey(file)}
                                                                    sx={{
                                                                        m: 0,
                                                                        px: 1,
                                                                        py: 0.25,
                                                                        border: '1px solid',
                                                                        borderColor: 'divider',
                                                                        borderRadius: 1,
                                                                        bgcolor: enabled(file)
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
                                                                                sx={{ overflowWrap: 'anywhere' }}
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
                                                    </Stack>
                                                )}
                                            </Box>
                                        ))}
                                    {!current.some((dataset) => roleFor(dataset) === role) && (
                                        <Typography variant="body2" color="text.secondary">
                                            No {role === 'overlay' ? 'tensor' : 'tract'} datasets found for this
                                            subject.
                                        </Typography>
                                    )}
                                </Stack>
                                {role === 'overlay' && scene.layers.some((layer) => layer.role === 'overlay') && (
                                    <Box sx={{ mt: 1 }}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={showTensorOnStart}
                                                    disabled={locked}
                                                    onChange={(_, checked) => setShowTensorOnStart(checked)}
                                                />
                                            }
                                            label="Load tensor map overlay on launch"
                                        />
                                        <Typography variant="body2" color="text.secondary">
                                            Other selected maps start hidden. Turn this off to start without a tensor
                                            overlay. All selected maps can be toggled on in MrView.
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
                            <Alert severity="error" action={<Button onClick={() => related.refetch()}>Retry</Button>}>
                                Could not load related project datasets.
                            </Alert>
                        )}
                        {files.isError && (
                            <Alert severity="error" action={<Button onClick={() => files.refetch()}>Retry</Button>}>
                                {axios.isAxiosError(files.error) &&
                                typeof files.error.response?.data?.message === 'string'
                                    ? files.error.response.data.message
                                    : 'Could not read the selected dataset files.'}
                            </Alert>
                        )}
                        <Alert severity="info">
                            Images and tracts must already share the same spatial coordinates. Matching subjects does
                            not verify registration, especially across sessions.
                        </Alert>
                        <Typography variant="body2" color="text.secondary">
                            Toggle loaded maps and tracts in MrView’s Overlay and Tractography panels. Temporary display
                            names leave your original files unchanged.
                        </Typography>
                        {!!problem && <Alert severity="warning">{problem}</Alert>}
                    </Stack>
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
                    <Box sx={{ my: 2 }}>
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
                {worker.isError && (
                    <Alert severity="info">
                        Session details are temporarily unavailable. Preparation will continue.
                    </Alert>
                )}
                {url && (
                    <>
                        <Button href={url} target="_blank" rel="noopener noreferrer">
                            Open desktop in a new tab
                        </Button>
                        <Box
                            component="iframe"
                            title="Combined MrView desktop"
                            src={url}
                            allow="fullscreen"
                            allowFullScreen
                            sx={{ width: '100%', height: '65vh', border: 0 }}
                        />
                    </>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>
                    {url
                        ? 'Toggle layers inside MrView.'
                        : `${scene.layers.filter((layer) => layer.role !== 'base').length} maps and tracts · ${formatBytes(size.bytes)}${size.unknown ? ' + unknown sizes' : ''}`}{' '}
                    Sessions last up to one hour.
                </Typography>
                {taskId && (
                    <Button onClick={stop} disabled={stopping}>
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
                        onClick={launch}
                        disabled={
                            locked || !!problem || !project || files.isPending || files.isFetching || files.isError
                        }
                    >
                        {busy ? 'Starting MrView…' : 'Open in MrView'}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
