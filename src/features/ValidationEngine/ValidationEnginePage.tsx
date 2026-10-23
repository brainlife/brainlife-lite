import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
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
    TextField,
    Typography,
} from '@mui/material';
import { ChevronDown, CloudDownload, Info, Upload, X, ArrowRight, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Batch, engineApi, engineError, filenameIssue, parseFilename, Source, Submission } from './validationEngine';

import SubmissionGuide, { SubmissionInstructions } from './SubmissionGuide';
import InputImagesDownload from './InputImagesDownload';
import EvaluationActivity from './EvaluationActivity';
import EngineLeaderboard from './EngineLeaderboard';

type Entry = { key: string; source: Source; file?: File; label?: File; datatype: string };
const panel = { p: { xs: 2, md: 3 }, borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 'none' };
export default function ValidationEnginePage() {
    const { auth } = useAuth();
    const account = auth.payload.sub;
    const isAdmin = auth.payload.scopes?.warehouse?.includes('admin') ?? false;
    const cache = useQueryClient();
    const config = useQuery({ queryKey: ['validation-engine', 'config', account], queryFn: engineApi.config });
    const batches = useQuery({
        queryKey: ['validation-engine', 'batches', account],
        queryFn: engineApi.batches,
        refetchInterval: 5000,
    });
    const leaderboard = useQuery({
        queryKey: ['validation-engine', 'leaderboard', account, isAdmin],
        queryFn: () => engineApi.leaderboard(isAdmin),
        refetchInterval: 15000,
    });
    const [team, setTeam] = useState('');
    const [description, setDescription] = useState('');
    const [step, setStep] = useState(0);
    const [instructionsOpen, setInstructionsOpen] = useState(false);
    const [formOpen, setFormOpen] = useState(true);
    const [formFocusRequest, setFormFocusRequest] = useState(0);
    const formRef = useRef<HTMLDivElement>(null);
    const teamInput = useRef<HTMLInputElement>(null);
    useEffect(() => {
        if (!formFocusRequest) return;
        teamInput.current?.focus({ preventScroll: true });
        formRef.current?.scrollIntoView({
            block: 'start',
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    }, [formFocusRequest]);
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
    const initialized = useRef(false);
    useEffect(() => {
        if (batches.isSuccess && !initialized.current) {
            initialized.current = true;
            if (batches.data.length && !team) setFormOpen(false);
        }
    }, [batches.isSuccess, batches.data, team]);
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
    const filesReady =
        !!config.data?.ready &&
        config.data.version === 3 &&
        !!description.trim() &&
        accessAllowed &&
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
    const ready = filesReady && confirmed;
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
    const openSubmission = () => {
        initialized.current = true;
        if (submitted) reset();
        else {
            setStep(0);
            setFormOpen(true);
        }
        setFormFocusRequest((request) => request + 1);
    };
    return (
        <Box sx={{ py: 3, mx: { xs: 1.5, md: 4 }, maxWidth: 1500, minWidth: 0 }}>
            <Stack spacing={2.5}>
                <Paper
                    sx={{
                        ...panel,
                        background: 'linear-gradient(135deg, #071325 0%, #0b1a30 60%, #0f2545 100%)',
                        color: 'white',
                    }}
                >
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        gap={1}
                    >
                        <Box minWidth={0}>
                            <Typography
                                variant="h4"
                                fontWeight={700}
                                sx={{ fontSize: { xs: '1.65rem', md: '2.125rem' } }}
                            >
                                Validation Engine
                            </Typography>
                            <Typography sx={{ mt: 1, opacity: 0.85 }}>
                                Submit predictions, follow evaluations, and compare results.
                            </Typography>
                        </Box>
                        <Button
                            size="small"
                            startIcon={<Plus size={16} />}
                            disabled={busy || !!current?.files?.some((row) => row.status === 'awaiting_upload')}
                            onClick={openSubmission}
                            sx={{
                                color: 'white',
                                flexShrink: 0,
                                border: '1px solid #ffffff55',
                                '&.Mui-disabled': { color: '#ffffff66' },
                            }}
                        >
                            New submission
                        </Button>
                    </Stack>
                </Paper>
                <Paper
                    component="section"
                    aria-labelledby="submission-introduction"
                    variant="outlined"
                    sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 3, bgcolor: '#f0f6fc', borderColor: '#cbdced' }}
                >
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                        <Info size={21} color="#426b96" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                        <Box minWidth={0}>
                            <Typography
                                id="submission-introduction"
                                fontWeight={700}
                                sx={{ mb: 0.5, color: '#243b53' }}
                            >
                                Before you submit
                            </Typography>
                            <Typography variant="body2" sx={{ lineHeight: 1.7, color: '#334e68' }}>
                                This tool evaluates axonal segmentation methods by comparing your predictions with
                                hidden reference masks.
                            </Typography>
                            <Box
                                component="ol"
                                sx={{
                                    my: 1,
                                    pl: 2.5,
                                    color: '#334e68',
                                    typography: 'body2',
                                    lineHeight: 1.7,
                                    '& li + li': { mt: 0.5 },
                                }}
                            >
                                <li>Download the benchmark below.</li>
                                <li>
                                    Have an axonal segmentation method ready and run your method locally on every image.
                                </li>
                                <li>
                                    Upload one predicted segmentation mask (<Box component="code">.nii.gz</Box>) per
                                    image.{' '}
                                    <Link
                                        component="button"
                                        type="button"
                                        variant="inherit"
                                        onClick={() => setInstructionsOpen(true)}
                                    >
                                        Full submission instructions
                                    </Link>
                                </li>
                            </Box>
                            <Typography variant="body2" sx={{ lineHeight: 1.7, color: '#334e68' }}>
                                Keep each image’s size, alignment, and subject folder. Replace{' '}
                                <Box component="code">desc-input</Box> with <Box component="code">desc-pred</Box> in
                                each filename.
                            </Typography>
                            <InputImagesDownload />
                            <Dialog
                                open={instructionsOpen}
                                onClose={() => setInstructionsOpen(false)}
                                fullWidth
                                maxWidth="md"
                                aria-labelledby="submission-instructions-title"
                            >
                                <DialogTitle component="div">
                                    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                                        <Typography id="submission-instructions-title" variant="h6">
                                            Full submission instructions
                                        </Typography>
                                        <IconButton
                                            aria-label="Close submission instructions"
                                            onClick={() => setInstructionsOpen(false)}
                                        >
                                            <X />
                                        </IconButton>
                                    </Stack>
                                </DialogTitle>
                                <DialogContent dividers>
                                    <SubmissionInstructions aliases={config.data?.anonymousSubjects || []} />
                                </DialogContent>
                            </Dialog>
                        </Box>
                    </Stack>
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
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'minmax(0, 1fr)',
                            lg: formOpen ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
                        },
                        gap: 2.5,
                        alignItems: { xs: 'start', lg: 'stretch' },
                    }}
                >
                    {formOpen && (
                        <Paper ref={formRef} sx={{ ...panel, minWidth: 0, scrollMarginTop: 24 }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                                <Typography variant="h6" fontWeight={700}>
                                    New submission
                                </Typography>
                                <Button size="small" onClick={() => setFormOpen(!formOpen)}>
                                    {formOpen ? 'Hide form' : 'Show form'}
                                </Button>
                                {submitted && (
                                    <Button
                                        size="small"
                                        disabled={
                                            busy ||
                                            (current?.files || []).some((row) => row.status === 'awaiting_upload')
                                        }
                                        onClick={reset}
                                    >
                                        New submission
                                    </Button>
                                )}
                            </Stack>
                            {formOpen && (
                                <>
                                    <Stepper
                                        activeStep={step}
                                        sx={{ my: 3, '& .MuiStepLabel-label': { fontSize: '0.8rem' } }}
                                    >
                                        <Step>
                                            <StepButton onClick={() => setStep(0)}>Team</StepButton>
                                        </Step>
                                        <Step>
                                            <StepButton
                                                disabled={!team.trim() || !description.trim() || !accessAllowed}
                                                onClick={() => setStep(1)}
                                            >
                                                Files
                                            </StepButton>
                                        </Step>
                                        <Step>
                                            <StepButton disabled={!filesReady} onClick={() => setStep(2)}>
                                                Review
                                            </StepButton>
                                        </Step>
                                    </Stepper>
                                    {step === 0 ? (
                                        <Stack spacing={2}>
                                            <TextField
                                                label="Team name"
                                                inputRef={teamInput}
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
                                                    This team already exists. An administrator must approve you before
                                                    you can submit for it.
                                                </Alert>
                                            )}
                                            {teamAccess.data?.status === 'pending' && (
                                                <Alert severity="info">
                                                    Your team membership request is waiting for administrator approval.
                                                    This page will update when it is approved.
                                                </Alert>
                                            )}
                                            {teamAccess.data?.status === 'rejected' && (
                                                <Alert severity="warning">
                                                    Your membership request was not approved. Contact a Brainlife
                                                    administrator if this needs to be reviewed.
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
                                    ) : step === 1 ? (
                                        <Stack spacing={2}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Button onClick={() => setStep(0)}>Back</Button>
                                                <Typography variant="body2">{team}</Typography>
                                            </Stack>
                                            <Box
                                                sx={{
                                                    p: 1.5,
                                                    border: '1px solid',
                                                    borderColor: 'divider',
                                                    borderRadius: 2,
                                                    bgcolor: 'action.hover',
                                                }}
                                            >
                                                <Typography variant="body2" fontWeight={700}>
                                                    Keep the filename. Change only input → pred.
                                                </Typography>
                                                <Typography
                                                    component="code"
                                                    sx={{
                                                        display: 'block',
                                                        fontSize: '.75rem',
                                                        overflowWrap: 'anywhere',
                                                        my: 0.75,
                                                    }}
                                                >
                                                    sub-{config.data?.anonymousSubjects?.[0] || '01'}
                                                    _stain-PV_seg-WM1_desc-pred_SPIM.nii.gz
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    One prediction for each supplied image, in the same subject folders.
                                                </Typography>
                                            </Box>
                                            <SubmissionGuide aliases={config.data?.anonymousSubjects || []} />
                                            {!!config.data?.requiredFiles?.length && (
                                                <Accordion
                                                    disableGutters
                                                    elevation={0}
                                                    sx={{
                                                        border: '1px solid',
                                                        borderColor: 'divider',
                                                        borderRadius: 2,
                                                        '&::before': { display: 'none' },
                                                    }}
                                                >
                                                    <AccordionSummary expandIcon={<ChevronDown size={16} />}>
                                                        <Typography variant="body2">
                                                            Required filenames · {config.data.requiredFiles.length}{' '}
                                                            images
                                                        </Typography>
                                                    </AccordionSummary>
                                                    <AccordionDetails>
                                                        <Box
                                                            component="ul"
                                                            sx={{
                                                                m: 0,
                                                                pl: 2,
                                                                maxHeight: 160,
                                                                overflowY: 'auto',
                                                                fontFamily: 'monospace',
                                                                fontSize: '.75rem',
                                                                overflowWrap: 'anywhere',
                                                            }}
                                                        >
                                                            {config.data.requiredFiles.map((file) => (
                                                                <li key={file.path}>{file.path}</li>
                                                            ))}
                                                        </Box>
                                                    </AccordionDetails>
                                                </Accordion>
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
                                                            <MenuItem
                                                                key={type.id}
                                                                value={type.id}
                                                                disabled={!type.supported}
                                                            >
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
                                            {review.error && (
                                                <Alert severity="error">{engineError(review.error)}</Alert>
                                            )}
                                            {review.isFetching && <LinearProgress />}
                                            {review.data?.message && (
                                                <Alert severity="warning">{review.data.message}</Alert>
                                            )}
                                            {!!entries.length && (
                                                <Typography fontWeight={700}>
                                                    Review {entries.length} {entries.length === 1 ? 'file' : 'files'}
                                                </Typography>
                                            )}
                                            <Box sx={{ maxHeight: 260, overflowY: 'auto' }}>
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
                                                                            sx={{
                                                                                overflowWrap: 'anywhere',
                                                                                minWidth: 0,
                                                                            }}
                                                                        >
                                                                            {entry.source.filename}
                                                                        </Typography>
                                                                        <IconButton
                                                                            disabled={locked}
                                                                            aria-label={`Remove ${entry.source.filename}`}
                                                                            onClick={() => {
                                                                                setEntries((old) =>
                                                                                    old.filter(
                                                                                        (item) => item.key !== entry.key
                                                                                    )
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
                                                                            This filename appears more than once. Rename
                                                                            or remove the duplicate.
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
                                                                        <Alert
                                                                            severity={
                                                                                checked.valid ? 'success' : 'error'
                                                                            }
                                                                        >
                                                                            {checked.valid
                                                                                ? `sub-${alias(entry)} · Filename checked`
                                                                                : checked.message}
                                                                        </Alert>
                                                                    )}
                                                                    {types.find((type) => type.id === entry.datatype)
                                                                        ?.name === 'neuro/parcellation/volume' && (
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
                                                                                    const label =
                                                                                        event.target.files?.[0];
                                                                                    if (label)
                                                                                        update(entry.key, {
                                                                                            label,
                                                                                            source: {
                                                                                                ...entry.source,
                                                                                                label: {
                                                                                                    filename:
                                                                                                        label.name,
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
                                                    Two files describe the same anonymous subject and comparison. Keep
                                                    one prediction per comparison in this batch.
                                                </Alert>
                                            )}
                                            <Button
                                                variant="contained"
                                                endIcon={<ArrowRight size={16} />}
                                                disabled={!filesReady || locked}
                                                onClick={() => setStep(2)}
                                            >
                                                Review submission
                                            </Button>
                                        </Stack>
                                    ) : (
                                        <Stack spacing={2}>
                                            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                                                <Typography variant="overline" color="text.secondary">
                                                    Ready to evaluate
                                                </Typography>
                                                <Typography
                                                    variant="h6"
                                                    fontWeight={700}
                                                    sx={{ overflowWrap: 'anywhere' }}
                                                >
                                                    {team}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{
                                                        my: 1,
                                                        maxHeight: 120,
                                                        overflowY: 'auto',
                                                        overflowWrap: 'anywhere',
                                                    }}
                                                >
                                                    {description}
                                                </Typography>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {entries.length} predictions ·{' '}
                                                    {new Set(entries.map((entry) => alias(entry))).size} subjects
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary">
                                                We’ll check your files, run the evaluation, and combine the scores. You
                                                can follow every stage in Your evaluations.
                                            </Typography>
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
                                                We’ll save your uploads and scores in your team’s public project. Ground
                                                truth and evaluation processing stay in a separate private project.
                                            </Typography>
                                            <Stack direction="row" justifyContent="space-between" gap={1}>
                                                <Button disabled={locked} onClick={() => setStep(1)}>
                                                    Back to files
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    disabled={!ready || locked}
                                                    onClick={() => void start()}
                                                >
                                                    {busy ? 'Working…' : 'Start validation'}
                                                </Button>
                                            </Stack>
                                        </Stack>
                                    )}
                                </>
                            )}
                        </Paper>
                    )}
                    <EvaluationActivity
                        batches={
                            submitted && !batches.data?.some((batch) => batch.id === submitted.id)
                                ? [submitted, ...(batches.data || [])]
                                : batches.data || []
                        }
                        preferredId={submitted?.id}
                        loading={batches.isLoading}
                        error={batches.error ? engineError(batches.error) : undefined}
                        busy={busy}
                        progress={progress}
                        uploadErrors={uploadErrors}
                        resume={(row) =>
                            row.status === 'awaiting_upload' &&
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
                                            const label = files.find((file) => file.name === 'label.json');
                                            if ((row.provider === 'local' && !file) || (row.labelRequired && !label)) {
                                                setUploadErrors((old) => ({
                                                    ...old,
                                                    [row.id]:
                                                        'Choose the original image and its label.json if required.',
                                                }));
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
                            )
                        }
                    />
                </Box>
                <EngineLeaderboard
                    isAdmin={isAdmin}
                    onVisibilityChange={async (id, hidden) => {
                        await engineApi.setLeaderboardVisibility(id, hidden);
                        await cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard'] });
                    }}
                    batches={leaderboard.data || []}
                    loading={leaderboard.isLoading}
                    error={leaderboard.error ? engineError(leaderboard.error) : undefined}
                />
            </Stack>
        </Box>
    );
}
