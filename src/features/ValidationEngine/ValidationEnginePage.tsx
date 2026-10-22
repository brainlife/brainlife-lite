import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    FormControlLabel,
    IconButton,
    LinearProgress,
    Link,
    MenuItem,
    Paper,
    Stack,
    Step,
    StepButton,
    Stepper,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { ArrowUpRight, CloudDownload, Settings, Trophy, Upload, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
    Batch,
    engineApi,
    engineError,
    filenameIssue,
    formatSummary,
    METRICS,
    MetricGroup,
    parseFilename,
    Source,
    STATUS_LABELS,
    Submission,
    TERMINAL,
} from './validationEngine';

import SubmissionGuide from './SubmissionGuide';

type Entry = { key: string; source: Source; file?: File; label?: File; datatype: string };
const panel = { p: { xs: 2, md: 3 }, borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' };
const groupNames = { raw: 'Raw', target_informed_neighbor_corrected: 'Target-informed neighbor-corrected' };
const lowerIsBetter = new Set(['fpr', 'fdr', 'fp_fraction', 'fn_fraction']);
function Status({ status, message }: { status: string; message?: string }) {
    return (
        <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} alignItems="center">
                {!TERMINAL.has(status) && status !== 'awaiting_upload' && <CircularProgress size={14} />}
                <Chip
                    size="small"
                    label={STATUS_LABELS[status] || status}
                    color={status === 'complete' ? 'success' : TERMINAL.has(status) ? 'error' : 'default'}
                />
            </Stack>
            {message && (
                <Typography variant="caption" color="text.secondary">
                    {message}
                </Typography>
            )}
        </Stack>
    );
}
export default function ValidationEnginePage() {
    const { auth } = useAuth();
    const account = auth.payload.sub;
    const cache = useQueryClient();
    const config = useQuery({ queryKey: ['validation-engine', 'config', account], queryFn: engineApi.config });
    const batches = useQuery({
        queryKey: ['validation-engine', 'batches', account],
        queryFn: engineApi.batches,
        refetchInterval: 5000,
    });
    const leaderboard = useQuery({
        queryKey: ['validation-engine', 'leaderboard', account],
        queryFn: engineApi.leaderboard,
        refetchInterval: 15000,
    });
    const [team, setTeam] = useState('');
    const [description, setDescription] = useState('');
    const [step, setStep] = useState(0);
    const [formOpen, setFormOpen] = useState(true);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [defaultType, setDefaultType] = useState('');
    const [provider, setProvider] = useState<Source['provider']>('local');
    const [dandiset, setDandiset] = useState('');
    const [version, setVersion] = useState('draft');
    const [assetId, setAssetId] = useState('');
    const [busy, setBusy] = useState(false);
    const [resolving, setResolving] = useState(false);
    const [error, setError] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const [submitted, setSubmitted] = useState<Batch>();
    const [progress, setProgress] = useState<Record<string, number>>({});
    const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
    const [metricGroup, setMetricGroup] = useState<MetricGroup>('raw');
    const [comparison, setComparison] = useState('');
    const [sortMetric, setSortMetric] = useState('dice');
    const batchKey = useRef(crypto.randomUUID());
    const attempts = useRef(new Set<string>());
    const fileInput = useRef<HTMLInputElement>(null);
    const folderInput = useRef<HTMLInputElement>(null);
    const teamAccess = useQuery({
        queryKey: ['validation-engine', 'team-access', account, team.trim()],
        queryFn: () => engineApi.teamAccess(team.trim()),
        enabled: !!team.trim(),
        refetchInterval: 5000,
    });
    const accessAllowed = ['new', 'approved'].includes(teamAccess.data?.status || '') && !teamAccess.isError;
    const locked = busy || !!submitted;
    const types = config.data?.datatypes || [];
    const alias = (entry: Entry) => parseFilename(entry.source.filename).subject || '';
    const filesForRequest = entries.map((entry) => ({
        datatype: entry.datatype,
        source: {
            ...entry.source,
            label:
                types.find((type) => type.id === entry.datatype)?.name === 'neuro/parcellation/volume'
                    ? entry.source.label
                    : undefined,
        },
    }));
    const review = useQuery({
        queryKey: ['validation-engine', 'review', account, config.data?.challengeRevision, filesForRequest],
        queryFn: () => engineApi.review(filesForRequest, config.data!.challengeRevision!),
        enabled:
            !!config.data?.challengeRevision &&
            entries.length > 0 &&
            entries.every((entry) => !!entry.datatype && !filenameIssue(entry.source.filename)),
        retry: false,
    });
    const duplicateNames = new Set(
        entries
            .filter((entry, index) =>
                entries.some(
                    (other, j) =>
                        j !== index && other.source.filename.split('/').pop() === entry.source.filename.split('/').pop()
                )
            )
            .map((entry) => entry.key)
    );
    const identity = (entry: Entry) => {
        const parsed = parseFilename(entry.source.filename);
        return [parsed.subject, parsed.stain, parsed.crop, parsed.modality, entry.datatype].join(':');
    };
    const duplicateComparisons = entries.some((entry, index) =>
        entries.some((other, j) => j !== index && identity(other) === identity(entry))
    );
    const ready =
        !!config.data?.ready &&
        config.data.version === 3 &&
        !!description.trim() &&
        accessAllowed &&
        confirmed &&
        entries.length > 0 &&
        !duplicateComparisons &&
        !duplicateNames.size &&
        !review.isFetching &&
        !review.isError &&
        review.data?.complete === true &&
        review.data?.results.length === entries.length &&
        review.data.results.every((result) => result.valid) &&
        entries.every((entry) => {
            const type = types.find((type) => type.id === entry.datatype);
            return (
                !filenameIssue(entry.source.filename) &&
                type?.supported &&
                (type.name === 'neuro/tiff-volume' ? /\.tiff?$/i : /\.nii(?:\.gz)?$/i).test(entry.source.filename) &&
                (type.name !== 'neuro/parcellation/volume' || entry.source.label?.filename === 'label.json')
            );
        });
    const update = (key: string, fields: Partial<Entry>) => {
        setEntries((old) => old.map((entry) => (entry.key === key ? { ...entry, ...fields } : entry)));
        setConfirmed(false);
    };
    const addFiles = (list: FileList | null) => {
        if (!list) return;
        const files = Array.from(list);
        const images = files.filter((file) => /\.nii\.gz$/.test(file.name));
        const unsupported = files.filter(
            (file) => !/\.nii\.gz$/.test(file.name) && file.name !== 'label.json' && !file.name.startsWith('.')
        );
        if (!images.length || images.length > 1000) {
            setError('Choose a single image or a folder with 1–1,000 compressed NIfTI (.nii.gz) predictions.');
            return;
        }
        setError(
            unsupported.length
                ? `${unsupported.length} other file(s) were skipped. Only .nii.gz predictions and label.json files are used.`
                : ''
        );
        images.sort((a, b) => a.name.localeCompare(b.name));
        setEntries(
            images.map((file) => {
                const directory = file.webkitRelativePath.slice(0, file.webkitRelativePath.lastIndexOf('/') + 1);
                const label = files.find(
                    (candidate) =>
                        candidate.name === 'label.json' &&
                        candidate.webkitRelativePath.slice(0, candidate.webkitRelativePath.lastIndexOf('/') + 1) ===
                            directory
                );
                return {
                    key: crypto.randomUUID(),
                    file,
                    label,
                    source: {
                        provider: 'local',
                        filename: file.webkitRelativePath || file.name,
                        size: file.size,
                        ...(label && { label: { filename: label.name, size: label.size } }),
                    },
                    datatype: /\.tiff?$/i.test(file.name)
                        ? types.find((type) => type.name === 'neuro/tiff-volume')?.id || ''
                        : defaultType,
                };
            })
        );
        setConfirmed(false);
    };
    const resolveArchive = async () => {
        setResolving(true);
        setError('');
        try {
            const source = await engineApi.resolve({ provider, dandiset, version, assetId });
            setEntries((old) => [
                ...old,
                {
                    key: crypto.randomUUID(),
                    source,
                    datatype: /\.tiff?$/i.test(source.filename)
                        ? types.find((type) => type.name === 'neuro/tiff-volume')?.id || ''
                        : defaultType,
                },
            ]);
            setConfirmed(false);
        } catch (err) {
            setError(engineError(err));
        } finally {
            setResolving(false);
        }
    };
    const start = async () => {
        setBusy(true);
        setError('');
        try {
            const batch = await engineApi.createBatch(
                {
                    team: team.trim(),
                    description: description.trim(),
                    challengeRevision: config.data!.challengeRevision!,
                    files: filesForRequest,
                },
                batchKey.current
            );
            setSubmitted(batch);
            setFormOpen(false);
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches', account] });
        } catch (err) {
            setError(engineError(err));
        } finally {
            setBusy(false);
        }
    };
    const upload = useCallback(
        async (row: Submission, file?: File, label?: File) => {
            try {
                setUploadErrors((old) => ({ ...old, [row.id]: '' }));
                if (file)
                    await engineApi.upload(row.id, 'image', file, (value) =>
                        setProgress((old) => ({ ...old, [row.id]: value }))
                    );
                if (label && row.labelRequired) await engineApi.upload(row.id, 'label', label, () => undefined);
                await engineApi.completeUpload(row.id);
                setProgress((old) => ({ ...old, [row.id]: 100 }));
                await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches', account] });
            } catch (err) {
                setUploadErrors((old) => ({ ...old, [row.id]: engineError(err) }));
            }
        },
        [account, cache]
    );
    const current = batches.data?.find((batch) => batch.id === submitted?.id) || submitted;
    useEffect(() => {
        if (busy) return;
        const pending = (current?.files || []).filter(
            (row) => row.status === 'awaiting_upload' && !attempts.current.has(row.id)
        );
        if (!pending.length) return;
        const available = pending
            .map((row) => ({ row, entry: entries.find((entry) => entry.source.filename === row.filename) }))
            .filter((pair) => pair.entry && (pair.entry.file || pair.entry.label));
        if (!available.length) return;
        available.forEach(({ row }) => attempts.current.add(row.id));
        setBusy(true);
        void (async () => {
            try {
                for (const { row, entry } of available) await upload(row, entry!.file, entry!.label);
            } finally {
                setBusy(false);
            }
        })();
    }, [busy, current, entries, upload]);
    const reset = () => {
        setEntries([]);
        setSubmitted(undefined);
        setConfirmed(false);
        setStep(0);
        setFormOpen(true);
        batchKey.current = crypto.randomUUID();
        setError('');
    };
    const metricKeys = useMemo(
        () => [
            ...new Set([
                ...METRICS,
                ...(leaderboard.data || []).flatMap((batch) => Object.keys(batch.summary?.[metricGroup] || {})),
            ]),
        ],
        [leaderboard.data, metricGroup]
    );
    const comparisonOptions = useMemo(
        () => [
            ...new Map(
                (leaderboard.data || []).map((batch) => [
                    batch.comparisonKey,
                    `${batch.fileCount} comparisons · ${batch.team}`,
                ])
            ).entries(),
        ],
        [leaderboard.data]
    );
    const ranked = useMemo(
        () =>
            (leaderboard.data || [])
                .filter((batch) => !comparison || batch.comparisonKey === comparison)
                .slice()
                .sort((a, b) => {
                    const x = a.summary?.[metricGroup]?.[sortMetric]?.mean,
                        y = b.summary?.[metricGroup]?.[sortMetric]?.mean;
                    if (x == null) return y == null ? 0 : 1;
                    if (y == null) return -1;
                    return lowerIsBetter.has(sortMetric) ? x - y : y - x;
                }),
        [leaderboard.data, comparison, metricGroup, sortMetric]
    );
    const rankable = [...METRICS, 'fpr', 'fdr', 'fp_fraction', 'fn_fraction'].includes(sortMetric);
    return (
        <Box sx={{ py: 3, mx: { xs: 1.5, md: 4 }, maxWidth: 1500, minWidth: 0 }}>
            <Stack spacing={3}>
                <Paper
                    sx={{
                        ...panel,
                        background: 'linear-gradient(135deg, #071325 0%, #0b1a30 60%, #0f2545 100%)',
                        color: 'white',
                    }}
                >
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Settings size={19} />
                        <Typography variant="overline" sx={{ letterSpacing: 2 }}>
                            CONNECTS
                        </Typography>
                    </Stack>
                    <Typography variant="h4" fontWeight={700} sx={{ fontSize: { xs: '1.65rem', md: '2.125rem' } }}>
                        Validation Engine
                    </Typography>
                    <Typography sx={{ mt: 1, opacity: 0.85 }}>
                        Compare your segmentations with curated ground truth. Submit your files and track your team’s
                        results.
                    </Typography>
                </Paper>
                {config.isLoading && <LinearProgress />}
                {(config.error || (!config.isLoading && (!config.data?.ready || config.data.version !== 3))) && (
                    <Alert severity="warning">
                        {config.error
                            ? engineError(config.error)
                            : config.data?.message || 'The updated evaluation service is not ready yet.'}
                    </Alert>
                )}
                {error && (
                    <Alert severity="error" onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}
                <Paper sx={panel}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Typography variant="h6" fontWeight={700}>
                            Submit an evaluation
                        </Typography>
                        <Button size="small" onClick={() => setFormOpen(!formOpen)}>
                            {formOpen ? 'Hide form' : 'Show form'}
                        </Button>
                        {submitted && (
                            <Button
                                size="small"
                                disabled={
                                    busy || (current?.files || []).some((row) => row.status === 'awaiting_upload')
                                }
                                onClick={reset}
                            >
                                New submission
                            </Button>
                        )}
                    </Stack>
                    {!formOpen && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {submitted
                                ? 'Follow your files below. Keep this page open while files are uploading.'
                                : 'Open the form when you’re ready to submit.'}
                        </Typography>
                    )}
                    {formOpen && (
                        <>
                            <Stepper activeStep={step} sx={{ my: 3 }}>
                                <Step>
                                    <StepButton onClick={() => setStep(0)}>Team &amp; method</StepButton>
                                </Step>
                                <Step>
                                    <StepButton
                                        disabled={!team.trim() || !description.trim() || !accessAllowed}
                                        onClick={() => setStep(1)}
                                    >
                                        Files &amp; subjects
                                    </StepButton>
                                </Step>
                            </Stepper>
                            {step === 0 ? (
                                <Stack spacing={2}>
                                    <TextField
                                        label="Team name"
                                        value={team}
                                        disabled={locked}
                                        required
                                        inputProps={{ maxLength: 80 }}
                                        onChange={(event) => setTeam(event.target.value)}
                                        helperText="Your team name appears on the leaderboard and your public project."
                                    />
                                    <TextField
                                        label="Description"
                                        multiline
                                        minRows={3}
                                        value={description}
                                        disabled={locked}
                                        required
                                        inputProps={{ maxLength: 5000 }}
                                        onChange={(event) => setDescription(event.target.value)}
                                        placeholder="Describe your method. Include any bioRxiv or DOI links you’d like to share with your submission."
                                        helperText="This description will be shared with your submission."
                                    />
                                    {teamAccess.error && (
                                        <Alert severity="error">{engineError(teamAccess.error)}</Alert>
                                    )}
                                    {teamAccess.data?.status === 'required' && (
                                        <Alert
                                            severity="info"
                                            action={
                                                <Button
                                                    onClick={async () => {
                                                        try {
                                                            await engineApi.requestTeamAccess(team.trim());
                                                            await teamAccess.refetch();
                                                        } catch (err) {
                                                            setError(engineError(err));
                                                        }
                                                    }}
                                                >
                                                    Request access
                                                </Button>
                                            }
                                        >
                                            This team already exists. An administrator must approve you before you can
                                            submit for it.
                                        </Alert>
                                    )}
                                    {teamAccess.data?.status === 'pending' && (
                                        <Alert severity="info">
                                            Your team membership request is waiting for administrator approval. This
                                            page will update when it is approved.
                                        </Alert>
                                    )}
                                    {teamAccess.data?.status === 'rejected' && (
                                        <Alert severity="warning">
                                            Your membership request was not approved. Contact a Brainlife administrator
                                            if this needs to be reviewed.
                                        </Alert>
                                    )}
                                    <Box>
                                        <Button
                                            variant="contained"
                                            disabled={!team.trim() || !description.trim() || !accessAllowed}
                                            onClick={() => setStep(1)}
                                        >
                                            Continue
                                        </Button>
                                    </Box>
                                </Stack>
                            ) : (
                                <Stack spacing={2}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Button onClick={() => setStep(0)}>Back</Button>
                                        <Typography variant="body2">{team}</Typography>
                                    </Stack>
                                    <SubmissionGuide aliases={config.data?.anonymousSubjects || []} />
                                    {!!config.data?.requiredFiles?.length && (
                                        <Box>
                                            <Typography fontWeight={700}>
                                                Required predictions ({config.data.requiredFiles.length})
                                            </Typography>
                                            <Box
                                                component="ul"
                                                sx={{
                                                    maxHeight: 160,
                                                    fontFamily: 'monospace',
                                                    overflowY: 'auto',
                                                    fontSize: '0.8rem',
                                                    overflowWrap: 'anywhere',
                                                }}
                                            >
                                                {config.data.requiredFiles.map((file) => (
                                                    <li key={file.path}>{file.path}</li>
                                                ))}
                                            </Box>
                                        </Box>
                                    )}
                                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                        <TextField
                                            select
                                            label="Default NIfTI type"
                                            value={defaultType}
                                            disabled={locked}
                                            sx={{ flex: 1 }}
                                            helperText="You can change the type for each file below."
                                            onChange={(event) => {
                                                setDefaultType(event.target.value);
                                                setEntries((old) =>
                                                    old.map((entry) =>
                                                        /\.nii(?:\.gz)?$/i.test(entry.source.filename)
                                                            ? {
                                                                  ...entry,
                                                                  datatype: event.target.value,
                                                              }
                                                            : entry
                                                    )
                                                );
                                                setConfirmed(false);
                                            }}
                                        >
                                            {types
                                                .filter((type) => type.name !== 'neuro/tiff-volume')
                                                .map((type) => (
                                                    <MenuItem key={type.id} value={type.id} disabled={!type.supported}>
                                                        {type.label}
                                                    </MenuItem>
                                                ))}
                                            <MenuItem disabled>Zarr — coming later</MenuItem>
                                            <MenuItem disabled>OME-Zarr — coming later</MenuItem>
                                        </TextField>
                                        <TextField
                                            select
                                            label="Data source"
                                            value={provider}
                                            disabled={locked}
                                            sx={{ flex: 1 }}
                                            onChange={(event) => {
                                                setProvider(event.target.value as Source['provider']);
                                            }}
                                        >
                                            <MenuItem value="local">Local files or folder</MenuItem>
                                            <MenuItem value="dandi">DANDI</MenuItem>
                                            <MenuItem value="ember">EMBER</MenuItem>
                                            <MenuItem disabled>BossDB — export to .nii.gz first</MenuItem>
                                        </TextField>
                                    </Stack>
                                    {provider === 'local' ? (
                                        <Box
                                            sx={{
                                                border: '1px dashed',
                                                borderColor: 'divider',
                                                borderRadius: 2,
                                                p: 2,
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Upload size={24} />
                                            <Typography sx={{ my: 1 }}>
                                                Choose one image or a folder with up to 1,000 predictions.
                                            </Typography>
                                            <Stack direction="row" justifyContent="center" spacing={1}>
                                                <Button
                                                    variant="outlined"
                                                    disabled={locked}
                                                    onClick={() => fileInput.current?.click()}
                                                >
                                                    Choose file
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    disabled={locked}
                                                    onClick={() => folderInput.current?.click()}
                                                >
                                                    Choose folder
                                                </Button>
                                            </Stack>
                                            <input
                                                ref={fileInput}
                                                type="file"
                                                hidden
                                                accept=".nii.gz"
                                                onChange={(event) => addFiles(event.target.files)}
                                            />
                                            <input
                                                ref={folderInput}
                                                type="file"
                                                hidden
                                                multiple
                                                {...{ webkitdirectory: '', directory: '' }}
                                                onChange={(event) => addFiles(event.target.files)}
                                            />
                                        </Box>
                                    ) : (
                                        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
                                            <TextField
                                                label="Dataset ID"
                                                value={dandiset}
                                                placeholder="000724"
                                                disabled={locked}
                                                onChange={(event) => setDandiset(event.target.value)}
                                            />
                                            <TextField
                                                label="Version"
                                                value={version}
                                                disabled={locked}
                                                onChange={(event) => setVersion(event.target.value)}
                                            />
                                            <TextField
                                                label="Asset ID"
                                                value={assetId}
                                                disabled={locked}
                                                onChange={(event) => setAssetId(event.target.value)}
                                                sx={{ flex: 1 }}
                                            />
                                            <Button
                                                startIcon={<CloudDownload size={16} />}
                                                disabled={
                                                    locked ||
                                                    resolving ||
                                                    entries.length >= 1000 ||
                                                    !dandiset ||
                                                    !version ||
                                                    !assetId
                                                }
                                                onClick={() => void resolveArchive()}
                                            >
                                                {resolving ? 'Finding file…' : 'Add file'}
                                            </Button>
                                        </Stack>
                                    )}
                                    {review.error && <Alert severity="error">{engineError(review.error)}</Alert>}
                                    {review.isFetching && <LinearProgress />}
                                    {review.data?.message && <Alert severity="warning">{review.data.message}</Alert>}
                                    {!!entries.length && (
                                        <Typography fontWeight={700}>
                                            Review {entries.length} {entries.length === 1 ? 'file' : 'files'}
                                        </Typography>
                                    )}
                                    <Box sx={{ maxHeight: 480, overflowY: 'auto' }}>
                                        <Stack spacing={2}>
                                            {entries.map((entry) => {
                                                const issue = filenameIssue(entry.source.filename);
                                                const checked = review.data?.results.find(
                                                    (result) => result.filename === entry.source.filename
                                                );
                                                return (
                                                    <Paper
                                                        key={entry.key}
                                                        variant="outlined"
                                                        sx={{ p: 2, borderRadius: 2 }}
                                                    >
                                                        <Stack spacing={1.5}>
                                                            <Stack
                                                                direction="row"
                                                                justifyContent="space-between"
                                                                alignItems="center"
                                                            >
                                                                <Typography
                                                                    fontWeight={600}
                                                                    sx={{ overflowWrap: 'anywhere', minWidth: 0 }}
                                                                >
                                                                    {entry.source.filename}
                                                                </Typography>
                                                                <IconButton
                                                                    disabled={locked}
                                                                    aria-label={`Remove ${entry.source.filename}`}
                                                                    onClick={() => {
                                                                        setEntries((old) =>
                                                                            old.filter((item) => item.key !== entry.key)
                                                                        );
                                                                        setConfirmed(false);
                                                                    }}
                                                                >
                                                                    <X size={16} />
                                                                </IconButton>
                                                            </Stack>
                                                            {issue && <Alert severity="error">{issue}</Alert>}
                                                            {duplicateNames.has(entry.key) && (
                                                                <Alert severity="error">
                                                                    This filename appears more than once. Rename or
                                                                    remove the duplicate.
                                                                </Alert>
                                                            )}
                                                            <TextField
                                                                select
                                                                size="small"
                                                                label={`File type for ${entry.source.filename}`}
                                                                value={entry.datatype}
                                                                disabled={locked}
                                                                onChange={(event) =>
                                                                    update(entry.key, {
                                                                        datatype: event.target.value,
                                                                    })
                                                                }
                                                            >
                                                                {types.map((type) => (
                                                                    <MenuItem
                                                                        key={type.id}
                                                                        value={type.id}
                                                                        disabled={
                                                                            !type.supported ||
                                                                            (type.name === 'neuro/tiff-volume'
                                                                                ? !/\.tiff?$/i.test(
                                                                                      entry.source.filename
                                                                                  )
                                                                                : !/\.nii(?:\.gz)?$/i.test(
                                                                                      entry.source.filename
                                                                                  ))
                                                                        }
                                                                    >
                                                                        {type.label}
                                                                    </MenuItem>
                                                                ))}
                                                            </TextField>
                                                            {!issue && checked && !review.isFetching && (
                                                                <Alert severity={checked.valid ? 'success' : 'error'}>
                                                                    {checked.valid
                                                                        ? `sub-${alias(entry)} is ready for evaluation. Reference matching is private.`
                                                                        : checked.message}
                                                                </Alert>
                                                            )}
                                                            {types.find((type) => type.id === entry.datatype)?.name ===
                                                                'neuro/parcellation/volume' && (
                                                                <Button
                                                                    component="label"
                                                                    disabled={locked}
                                                                    variant="outlined"
                                                                    size="small"
                                                                >
                                                                    {entry.label
                                                                        ? `Labels: ${entry.label.name}`
                                                                        : 'Add label.json'}
                                                                    <input
                                                                        hidden
                                                                        type="file"
                                                                        accept=".json"
                                                                        onChange={(event) => {
                                                                            const label = event.target.files?.[0];
                                                                            if (label)
                                                                                update(entry.key, {
                                                                                    label,
                                                                                    source: {
                                                                                        ...entry.source,
                                                                                        label: {
                                                                                            filename: label.name,
                                                                                            size: label.size,
                                                                                        },
                                                                                    },
                                                                                });
                                                                        }}
                                                                    />
                                                                </Button>
                                                            )}
                                                        </Stack>
                                                    </Paper>
                                                );
                                            })}
                                        </Stack>
                                    </Box>
                                    {duplicateComparisons && (
                                        <Alert severity="error">
                                            Two files describe the same anonymous subject and comparison. Keep one
                                            prediction per comparison in this batch.
                                        </Alert>
                                    )}
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={confirmed}
                                                disabled={locked || !entries.length}
                                                onChange={(event) => setConfirmed(event.target.checked)}
                                            />
                                        }
                                        label="I used the assigned anonymous subject labels and kept the original image size, spacing, and alignment. I understand my uploaded files, description, and scores will be public."
                                    />
                                    <Typography variant="body2" color="text.secondary">
                                        We’ll save your uploads and scores in your team’s public project. Ground truth
                                        and evaluation processing stay in a separate private project.
                                    </Typography>
                                    <Box>
                                        <Button
                                            variant="contained"
                                            disabled={!ready || locked}
                                            onClick={() => void start()}
                                        >
                                            {busy ? 'Working…' : 'Start validation'}
                                        </Button>
                                    </Box>
                                </Stack>
                            )}
                        </>
                    )}
                </Paper>
                <Paper sx={panel}>
                    <Typography variant="h6" fontWeight={700}>
                        Your evaluations
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Your latest 100 submission batches
                    </Typography>
                    {batches.error && <Alert severity="error">{engineError(batches.error)}</Alert>}
                    {batches.isLoading && <LinearProgress />}
                    {!batches.isLoading && !batches.data?.length && !batches.error && (
                        <Typography color="text.secondary" sx={{ py: 2 }}>
                            Your submissions and progress will appear here.
                        </Typography>
                    )}
                    <Box sx={{ maxHeight: 480, overflowY: 'auto' }}>
                        {(batches.data || []).map((batch) => (
                            <Box key={batch.id} sx={{ py: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                                <Stack
                                    direction={{ xs: 'column', md: 'row' }}
                                    justifyContent="space-between"
                                    spacing={2}
                                >
                                    <Box>
                                        <Typography fontWeight={700}>
                                            {batch.team} · {batch.fileCount}{' '}
                                            {batch.fileCount === 1 ? 'image' : 'images'}
                                        </Typography>
                                        {batch.projectId && (
                                            <Link component={RouterLink} to={`/projects/${batch.projectId}/data`}>
                                                Open public project <ArrowUpRight size={12} />
                                            </Link>
                                        )}
                                    </Box>
                                    <Status status={batch.status} message={batch.message} />
                                </Stack>
                                {(batch.files || []).map((row) => (
                                    <Box
                                        key={row.id}
                                        sx={{ mt: 2, pl: 1, borderLeft: '2px solid', borderColor: 'divider' }}
                                    >
                                        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                                            {row.filename}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Subject: sub-{row.filenameSubject}
                                        </Typography>
                                        <Status status={row.status} />
                                        {progress[row.id] !== undefined && row.status === 'awaiting_upload' && (
                                            <Box sx={{ mt: 1 }}>
                                                <LinearProgress variant="determinate" value={progress[row.id]} />
                                                <Typography variant="caption">
                                                    Uploading: {progress[row.id]}%
                                                </Typography>
                                            </Box>
                                        )}
                                        {(uploadErrors[row.id] ||
                                            (TERMINAL.has(row.status) && row.status !== 'complete')) && (
                                            <Alert severity="error">{uploadErrors[row.id] || row.message}</Alert>
                                        )}
                                        {row.status === 'awaiting_upload' &&
                                            !busy &&
                                            (!attempts.current.has(row.id) || uploadErrors[row.id]) && (
                                                <Button component="label" size="small">
                                                    Resume upload
                                                    <input
                                                        hidden
                                                        type="file"
                                                        multiple
                                                        accept=".nii.gz,.json"
                                                        onChange={async (event) => {
                                                            const files = Array.from(event.target.files || []);
                                                            const file = files.find(
                                                                (file) => file.name === row.filename.split('/').pop()
                                                            );
                                                            const label = files.find(
                                                                (file) => file.name === 'label.json'
                                                            );
                                                            if (
                                                                (row.provider === 'local' && !file) ||
                                                                (row.labelRequired && !label)
                                                            ) {
                                                                setError(
                                                                    'Choose the original image and its label.json if required.'
                                                                );
                                                                return;
                                                            }
                                                            attempts.current.add(row.id);
                                                            setBusy(true);
                                                            try {
                                                                await upload(row, file, label);
                                                            } finally {
                                                                setBusy(false);
                                                            }
                                                        }}
                                                    />
                                                </Button>
                                            )}
                                    </Box>
                                ))}
                            </Box>
                        ))}
                    </Box>
                </Paper>
                <Paper sx={panel}>
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Trophy size={22} />
                        <Typography variant="h5" fontWeight={700}>
                            Leaderboard
                        </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                        Each team’s newest complete batch, shown as average ± standard deviation. Each image counts
                        equally. A batch still running or with a failed file won’t replace an earlier score.
                    </Typography>
                    <Tabs
                        value={metricGroup}
                        onChange={(_, value) => setMetricGroup(value)}
                        variant="scrollable"
                        scrollButtons="auto"
                        aria-label="Metric results"
                    >
                        <Tab value="raw" label="Raw" />
                        <Tab value="target_informed_neighbor_corrected" label="Target-informed neighbor-corrected" />
                    </Tabs>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', my: 1 }}>
                        {metricGroup === 'raw'
                            ? 'Direct comparison of your segmentation with the reference.'
                            : 'Scores after a reference-guided adjustment that allows small boundary differences.'}
                    </Typography>
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ my: 2 }}>
                        <TextField
                            select
                            size="small"
                            label="Comparison set"
                            value={comparison}
                            onChange={(event) => setComparison(event.target.value)}
                            sx={{ flex: 1 }}
                        >
                            <MenuItem value="">All sets (unranked)</MenuItem>
                            {comparisonOptions.map(([key, label]) => (
                                <MenuItem key={key} value={key}>
                                    {label}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            size="small"
                            label="Sort by"
                            value={sortMetric}
                            onChange={(event) => setSortMetric(event.target.value)}
                            sx={{ minWidth: 150 }}
                        >
                            {metricKeys.map((key) => (
                                <MenuItem key={key} value={key}>
                                    {key.replace(/_/g, ' ')}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Stack>
                    {leaderboard.error && <Alert severity="error">{engineError(leaderboard.error)}</Alert>}
                    {leaderboard.isLoading && <LinearProgress />}
                    <TableContainer>
                        <Table size="small" aria-label={`${groupNames[metricGroup]} leaderboard`}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                    <TableCell>Rank</TableCell>
                                    <TableCell>Team</TableCell>
                                    <TableCell>Images</TableCell>
                                    {metricKeys.map((key) => (
                                        <TableCell
                                            key={key}
                                            align="right"
                                            sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}
                                        >
                                            {key === 'iou' ? 'IoU' : key.replace(/_/g, ' ')}
                                        </TableCell>
                                    ))}
                                    <TableCell>Evaluated</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {ranked.map((batch) => {
                                    const score = batch.summary?.[metricGroup]?.[sortMetric]?.mean;
                                    const rank =
                                        score == null
                                            ? undefined
                                            : 1 +
                                              ranked.filter((other) => {
                                                  const value = other.summary?.[metricGroup]?.[sortMetric]?.mean;
                                                  return (
                                                      value != null &&
                                                      (lowerIsBetter.has(sortMetric) ? value < score : value > score)
                                                  );
                                              }).length;
                                    return (
                                        <TableRow key={batch.id}>
                                            <TableCell>{comparison && rankable ? rank || '—' : '—'}</TableCell>
                                            <TableCell sx={{ minWidth: 160 }}>
                                                {batch.projectId ? (
                                                    <Link
                                                        component={RouterLink}
                                                        to={`/projects/${batch.projectId}/data`}
                                                    >
                                                        {batch.team}
                                                    </Link>
                                                ) : (
                                                    batch.team
                                                )}
                                                <Tooltip describeChild title={batch.description}>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            display: 'block',
                                                            maxWidth: 220,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {batch.description}
                                                    </Typography>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell>{batch.fileCount}</TableCell>
                                            {metricKeys.map((key) => (
                                                <TableCell
                                                    key={key}
                                                    align="right"
                                                    sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                                >
                                                    <Tooltip
                                                        describeChild
                                                        title={`${batch.summary?.[metricGroup]?.[key]?.n || 0} images with this score`}
                                                    >
                                                        <span>
                                                            {formatSummary(batch.summary?.[metricGroup]?.[key])}
                                                        </span>
                                                    </Tooltip>
                                                </TableCell>
                                            ))}
                                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                {new Date(batch.completedAt || batch.createdAt).toLocaleDateString()}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    {!ranked.length && !leaderboard.error && (
                        <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                            Team averages will appear after all files in a batch finish.
                        </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                        Choose a comparison set to rank teams using the same reference images and file types. Counts are
                        shown without ranks. A dash means no score is available. Standard deviation shows how much the
                        scores vary across images.
                    </Typography>
                </Paper>
            </Stack>
        </Box>
    );
}
