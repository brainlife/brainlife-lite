import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Checkbox,
    DialogActions,
    useMediaQuery,
    useTheme,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    IconButton,
    LinearProgress,
    Link,
    Paper,
    Stack,
    Step,
    StepButton,
    Stepper,
    TextField,
    Typography,
    Tab,
    Tabs,
    ThemeProvider,
    createTheme,
} from '@mui/material';
import { ChevronDown, BookOpen, Upload, X, ArrowRight, Plus, Settings, Clock3 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Batch, engineApi, engineError, filenameIssue, parseFilename, Source, Submission } from './validationEngine';

import SubmissionGuide, { SubmissionInstructions } from './SubmissionGuide';
import InputImagesDownload from './InputImagesDownload';
import EvaluationActivity from './EvaluationActivity';
import EngineLeaderboard from './EngineLeaderboard';
import EvaluationHistory from './EvaluationHistory';
import { evaluationStatus } from './enginePresentation';
import EvaluationOverview from './EvaluationOverview';
import { ActivityScope, activityRows } from './dashboardData';

type Entry = { key: string; source: Source; file?: File; label?: File; datatype: string };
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
    const [activityScope, setActivityScope] = useState<ActivityScope>({ period: '30', team: '', day: '' });
    const [view, setView] = useState('leaderboard');
    const [statusFilter, setStatusFilter] = useState('all');
    // Keep the current content mounted throughout the dialog's exit animation.
    // Closing must not select the evaluation branch or reveal a previously viewed batch.
    const [modal, setModal] = useState<'submission' | 'evaluation'>('submission');
    const [modalOpen, setModalOpen] = useState(false);
    const openModal = (content: 'submission' | 'evaluation') => {
        setModal(content);
        setModalOpen(true);
    };
    const [viewingId, setViewingId] = useState('');
    const appTheme = useTheme();
    const engineTheme = useMemo(
        () =>
            createTheme(appTheme, {
                palette: { text: { secondary: appTheme.palette.mode === 'dark' ? '#b3bfd1' : '#58677b' } },
                components: {
                    MuiButton: { styleOverrides: { root: { textTransform: 'none', borderRadius: 6 } } },
                    MuiTab: { styleOverrides: { root: { textTransform: 'none' } } },
                    MuiLink: { styleOverrides: { root: { fontFamily: appTheme.typography.fontFamily } } },
                },
            }),
        [appTheme]
    );
    const fullScreen = useMediaQuery(appTheme.breakpoints.down('sm'));
    const [entries, setEntries] = useState<Entry[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirmed, setConfirmed] = useState(false);
    const [submitted, setSubmitted] = useState<Batch>();
    const [progress, setProgress] = useState<Record<string, number>>({});
    const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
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
    const maskType = config.data?.datatypes.find((type) => type.name === 'neuro/mask' && type.supported);
    const alias = (entry: Entry) => parseFilename(entry.source.filename).subject || '';
    const filesForRequest = entries.map((entry) => ({ datatype: entry.datatype, source: entry.source }));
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
        entries.every(
            (entry) =>
                !filenameIssue(entry.source.filename) &&
                !!maskType &&
                entry.datatype === maskType.id &&
                /\.nii\.gz$/.test(entry.source.filename)
        );
    const ready = filesReady && confirmed;
    const addFiles = (list: FileList | null) => {
        if (!list) return;
        const files = Array.from(list);
        const images = files.filter((file) => /\.nii\.gz$/.test(file.name));
        const unsupported = files.filter((file) => !/\.nii\.gz$/.test(file.name) && !file.name.startsWith('.'));
        if (!images.length || images.length > 1000) {
            setError('Choose a single image or a folder with 1–1,000 compressed NIfTI (.nii.gz) predictions.');
            return;
        }
        setError(
            unsupported.length
                ? `${unsupported.length} other file(s) were skipped. Only .nii.gz predictions are used.`
                : ''
        );
        images.sort((a, b) => a.name.localeCompare(b.name));
        setEntries(
            images.map((file) => ({
                key: crypto.randomUUID(),
                file,
                source: { provider: 'local', filename: file.webkitRelativePath || file.name, size: file.size },
                datatype: maskType?.id || '',
            }))
        );
        setConfirmed(false);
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
            setViewingId(batch.id);
            openModal('evaluation');
            setView('evaluations');
            setStatusFilter('all');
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
        openModal('submission');
        batchKey.current = crypto.randomUUID();
        setError('');
    };
    const openSubmission = () => {
        if (submitted) reset();
        else openModal('submission');
    };
    const allBatches =
        submitted && !batches.data?.some((batch) => batch.id === submitted.id)
            ? [submitted, ...(batches.data || [])]
            : batches.data || [];
    const viewedBatch = allBatches.find((batch) => batch.id === viewingId);
    const completedBatches = allBatches
        .filter((batch) => batch.status === 'complete')
        .map((batch) => batch.id)
        .sort()
        .join(',');
    useEffect(() => {
        if (completedBatches) void cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard', account] });
    }, [completedBatches, cache, account]);
    const activityCounts = allBatches.reduce(
        (counts, batch) => {
            counts[evaluationStatus(batch, uploadErrors).kind]++;
            return counts;
        },
        { active: 0, attention: 0, complete: 0 }
    );
    const exploreActivity = (status: string, day = '') => {
        setStatusFilter(status);
        setActivityScope((scope) => ({ ...scope, day }));
        setView('evaluations');
        requestAnimationFrame(() => {
            document.getElementById('evaluations-tab')?.focus();
            document.getElementById('evaluations-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };
    const activityPanel = (
        <EvaluationOverview
            batches={allBatches}
            loading={batches.isLoading}
            error={batches.error ? engineError(batches.error) : undefined}
            scope={activityScope}
            onScope={setActivityScope}
            onExplore={exploreActivity}
            uploadErrors={uploadErrors}
            onRetry={() => {
                void batches.refetch();
            }}
        />
    );
    return (
        <ThemeProvider theme={engineTheme}>
            <Box
                sx={{
                    py: { xs: 2, md: 3.5 },
                    px: { xs: 2, md: 4 },
                    maxWidth: 1500,
                    mx: 'auto',
                    minWidth: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                    color: 'text.primary',
                    '& .MuiButton-root': { textTransform: 'none', borderRadius: 1.5 },
                    '& .MuiInputBase-root': { borderRadius: 1.5 },
                    '& .MuiButtonBase-root.Mui-focusVisible': { outline: '2px solid #426b96', outlineOffset: 2 },
                }}
            >
                <Stack spacing={2}>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        gap={2}
                    >
                        <Stack direction="row" alignItems="center" gap={1.5}>
                            <Box
                                sx={{
                                    display: { xs: 'none', sm: 'grid' },
                                    placeItems: 'center',
                                    width: 42,
                                    height: 42,
                                    bgcolor: '#10243e',
                                    color: '#e3edf9',
                                    borderRadius: 2,
                                }}
                            >
                                <Settings size={22} />
                            </Box>
                            <Box>
                                <Typography
                                    component="h1"
                                    variant="h4"
                                    sx={{
                                        fontSize: { xs: '1.55rem', md: '1.8rem' },
                                        fontWeight: 700,
                                        letterSpacing: '-.035em',
                                    }}
                                >
                                    Validation Engine
                                </Typography>
                                <Typography variant="body2" color="text.secondary" mt={0.5}>
                                    Benchmark axonal segmentation against undisclosed reference masks.
                                </Typography>
                            </Box>
                        </Stack>
                        <Button
                            variant="contained"
                            disableElevation
                            startIcon={<Plus size={17} />}
                            disabled={busy || !!current?.files?.some((row) => row.status === 'awaiting_upload')}
                            onClick={openSubmission}
                            sx={{
                                bgcolor: '#10243e',
                                color: 'white',
                                px: 2.25,
                                py: 1.1,
                                fontWeight: 600,
                                flexShrink: 0,
                                boxShadow: '0 2px 4px #10243e18',
                                '&:hover': { bgcolor: '#1d3d63' },
                            }}
                        >
                            New submission
                        </Button>
                    </Stack>
                    <Box
                        component="section"
                        aria-label="Axonal segmentation benchmark"
                        sx={{ pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }}
                    >
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            justifyContent="space-between"
                            gap={1}
                            mb={0}
                        >
                            <Box>
                                <Typography component="h2" fontSize="1rem" fontWeight={700}>
                                    Axonal segmentation benchmark
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Microscopy images · Predicted NIfTI masks
                                </Typography>
                            </Box>
                            <Box sx={{ maxWidth: { sm: 520 } }}>
                                <InputImagesDownload compact />
                            </Box>
                        </Stack>
                        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 1, mb: 2 }}>
                            <Button
                                size="small"
                                startIcon={<BookOpen size={15} />}
                                endIcon={<ArrowRight size={14} />}
                                onClick={() => setInstructionsOpen(true)}
                                sx={{ px: 0, fontWeight: 600 }}
                            >
                                Read submission guide
                            </Button>
                        </Stack>

                        <Box
                            component="ol"
                            aria-label="Getting started"
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                                gap: { xs: 2, md: 3 },
                                m: 0,
                                p: 0,
                                listStyle: 'none',
                            }}
                        >
                            {[
                                {
                                    title: 'Download the images',
                                    description:
                                        'Download the benchmark images. Unzip them and keep the subject folders.',
                                },
                                {
                                    title: 'Run your method',
                                    description:
                                        'Segment every image locally. Keep its size and alignment; save one .nii.gz mask per image.',
                                },
                                {
                                    title: 'Submit your predictions',
                                    description:
                                        'Replace desc-input with desc-pred in each filename. Choose New submission to upload and track your masks.',
                                },
                            ].map((step, index) => (
                                <Box
                                    component="li"
                                    key={step.title}
                                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0 }}
                                >
                                    <Box
                                        component="span"
                                        sx={{
                                            display: 'grid',
                                            placeItems: 'center',
                                            width: 24,
                                            height: 24,
                                            flexShrink: 0,
                                            borderRadius: '50%',
                                            bgcolor: 'action.hover',
                                            color: 'text.secondary',
                                            fontSize: '.75rem',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {index + 1}
                                    </Box>
                                    <Box minWidth={0}>
                                        <Typography variant="body2" fontWeight={650} lineHeight="24px">
                                            {step.title}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mt: 0.5, fontSize: '.8rem', lineHeight: 1.65, maxWidth: 340 }}
                                        >
                                            {step.description}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                    {config.isLoading && <LinearProgress />}
                    {(config.error || (!config.isLoading && (!config.data?.ready || config.data.version !== 3))) && (
                        <Alert
                            severity="warning"
                            action={
                                <Button
                                    size="small"
                                    onClick={() => {
                                        void config.refetch();
                                    }}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            {config.error
                                ? engineError(config.error)
                                : config.data?.message || 'The updated evaluation service is not ready yet.'}
                        </Alert>
                    )}
                    <Box>
                        <Tabs
                            value={view}
                            onChange={(_, value) => setView(value)}
                            aria-label="Validation views"
                            sx={{
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                                mb: 3,
                                minHeight: 44,
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    minHeight: 44,
                                    px: { xs: 1, sm: 2 },
                                    minWidth: 0,
                                    flex: { xs: 1, sm: '0 1 auto' },
                                    fontSize: '.85rem',
                                    fontWeight: 600,
                                },
                                '& .MuiTabs-indicator': { height: 2, bgcolor: '#10243e' },
                            }}
                        >
                            <Tab
                                id="leaderboard-tab"
                                aria-controls="leaderboard-panel"
                                value="leaderboard"
                                label="Leaderboard"
                            />
                            <Tab
                                id="evaluations-tab"
                                aria-controls="evaluations-panel"
                                value="evaluations"
                                label={
                                    <Stack
                                        direction="row"
                                        gap={1}
                                        rowGap={0.5}
                                        flexWrap="wrap"
                                        justifyContent="center"
                                        alignItems="center"
                                    >
                                        Your evaluations{' '}
                                        {!batches.isLoading && !batches.isError && activityCounts.active > 0 && (
                                            <Box
                                                component="span"
                                                sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    fontSize: '.7rem',
                                                    bgcolor: 'action.hover',
                                                    color: 'text.primary',
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 1,
                                                }}
                                            >
                                                <Clock3 size={12} />
                                                {activityCounts.active} active
                                            </Box>
                                        )}
                                    </Stack>
                                }
                            />
                        </Tabs>
                        <Box
                            role="tabpanel"
                            id="leaderboard-panel"
                            aria-labelledby="leaderboard-tab"
                            hidden={view !== 'leaderboard'}
                        >
                            <EngineLeaderboard
                                isAdmin={isAdmin}
                                onVisibilityChange={async (id, hidden) => {
                                    await engineApi.setLeaderboardVisibility(id, hidden);
                                    await cache.invalidateQueries({ queryKey: ['validation-engine', 'leaderboard'] });
                                    await cache.resetQueries({ queryKey: ['validation-engine', 'history'] });
                                    await cache.resetQueries({ queryKey: ['validation-engine', 'distributions'] });
                                }}
                                batches={leaderboard.data || []}
                                loading={leaderboard.isLoading}
                                onRetry={() => {
                                    void leaderboard.refetch();
                                }}
                                error={leaderboard.error ? engineError(leaderboard.error) : undefined}
                            />
                        </Box>
                        <Box
                            role="tabpanel"
                            id="evaluations-panel"
                            aria-labelledby="evaluations-tab"
                            hidden={view !== 'evaluations'}
                        >
                            <Box sx={{ mb: 3, pb: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                                {activityPanel}
                            </Box>
                            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={2}>
                                <Typography variant="caption" color="text.secondary">
                                    Your submissions ·{' '}
                                    {activityScope.period === 'all'
                                        ? 'Loaded history'
                                        : `Last ${activityScope.period} days`}{' '}
                                    · {activityScope.team || 'All your teams'}
                                    {activityScope.day ? ` · ${activityScope.day} UTC` : ''}
                                </Typography>
                                {activityScope.day && (
                                    <Button
                                        size="small"
                                        onClick={() => setActivityScope((scope) => ({ ...scope, day: '' }))}
                                    >
                                        Clear day filter
                                    </Button>
                                )}
                            </Stack>
                            <EvaluationHistory
                                filter={statusFilter}
                                onFilterChange={setStatusFilter}
                                batches={activityRows(allBatches, activityScope)}
                                loading={batches.isLoading}
                                onRetry={() => {
                                    void batches.refetch();
                                }}
                                error={batches.error ? engineError(batches.error) : undefined}
                                uploadErrors={uploadErrors}
                                onOpen={(id) => {
                                    setViewingId(id);
                                    openModal('evaluation');
                                }}
                            />
                        </Box>
                    </Box>
                    <Dialog
                        open={modalOpen}
                        onClose={() => setModalOpen(false)}
                        fullWidth
                        maxWidth="md"
                        fullScreen={fullScreen}
                        aria-labelledby="engine-submission-title"
                        PaperProps={{
                            sx: {
                                borderRadius: { xs: 0, sm: 2 },
                                '& .MuiButton-root': { textTransform: 'none' },
                                '& .MuiDialogContent-root': { px: { xs: 2, sm: 3 } },
                            },
                        }}
                    >
                        <DialogTitle component="div">
                            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
                                <Box minWidth={0}>
                                    <Typography id="engine-submission-title" variant="h6" fontWeight={700}>
                                        {modal === 'submission' ? 'New submission' : viewedBatch?.team || 'Evaluation'}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {modal === 'submission'
                                            ? 'Axonal segmentation · NIfTI masks (.nii.gz)'
                                            : viewedBatch?.status === 'complete'
                                              ? 'Completed evaluation · saved results'
                                              : 'Live evaluation tracking'}
                                    </Typography>
                                </Box>
                                <IconButton aria-label="Close submission" onClick={() => setModalOpen(false)}>
                                    <X />
                                </IconButton>
                            </Stack>
                        </DialogTitle>
                        <DialogContent dividers>
                            {error && (
                                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                                    {error}
                                </Alert>
                            )}
                            {modal === 'submission' ? (
                                <>
                                    <Stepper
                                        activeStep={step}
                                        sx={{
                                            mt: 1,
                                            mb: 3,
                                            pb: 2.5,
                                            borderBottom: '1px solid',
                                            borderColor: 'divider',
                                            '& .MuiStepLabel-label': { fontSize: '0.8rem' },
                                            '& .MuiStepIcon-root.Mui-active': { color: '#10243e' },
                                        }}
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
                                            <Link
                                                component="button"
                                                type="button"
                                                onClick={() => setInstructionsOpen(true)}
                                                sx={{ alignSelf: 'flex-start' }}
                                            >
                                                Benchmark images & full instructions
                                            </Link>
                                            <TextField
                                                label="Team name"
                                                autoFocus
                                                value={team}
                                                disabled={locked}
                                                required
                                                inputProps={{ maxLength: 80 }}
                                                onChange={(event) => setTeam(event.target.value)}
                                                helperText="Your team name appears on the leaderboard and your private team project."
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
                                        </Stack>
                                    ) : step === 1 ? (
                                        <Stack spacing={2}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Typography variant="subtitle2">Predictions for {team}</Typography>
                                            </Stack>
                                            {!maskType && (
                                                <Alert severity="warning">
                                                    Mask uploads are not available right now. Please try again later.
                                                </Alert>
                                            )}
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
                                                    Upload NIfTI masks (.nii.gz) from your computer.
                                                </Typography>
                                                <Stack direction="row" justifyContent="center" spacing={1}>
                                                    <Button
                                                        variant="outlined"
                                                        disabled={locked || !maskType}
                                                        onClick={() => fileInput.current?.click()}
                                                    >
                                                        Choose file
                                                    </Button>
                                                    <Button
                                                        variant="outlined"
                                                        disabled={locked || !maskType}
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
                                                <Stack spacing={0}>
                                                    {entries.map((entry) => {
                                                        const issue = filenameIssue(entry.source.filename);
                                                        const checked = review.data?.results.find(
                                                            (result) => result.filename === entry.source.filename
                                                        );
                                                        return (
                                                            <Paper
                                                                key={entry.key}
                                                                variant="outlined"
                                                                sx={{
                                                                    py: 1.5,
                                                                    px: 1,
                                                                    border: 0,
                                                                    borderBottom: '1px solid',
                                                                    borderColor: 'divider',
                                                                    borderRadius: 0,
                                                                    boxShadow: 'none',
                                                                }}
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
                                                                    {!issue && checked && !review.isFetching && (
                                                                        <Typography
                                                                            variant="caption"
                                                                            color={
                                                                                checked.valid
                                                                                    ? 'success.main'
                                                                                    : 'error.main'
                                                                            }
                                                                        >
                                                                            {checked.valid
                                                                                ? `sub-${alias(entry)} · Filename checked`
                                                                                : checked.message}
                                                                        </Typography>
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
                                                can follow every stage here, or reopen it from Your evaluations.
                                            </Typography>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={confirmed}
                                                        disabled={locked || !entries.length}
                                                        onChange={(event) => setConfirmed(event.target.checked)}
                                                    />
                                                }
                                                label="I used the assigned anonymous subject labels and kept the original image size, spacing, and alignment. I understand my description and summary scores will be shared on the leaderboard."
                                            />
                                            <Typography variant="body2" color="text.secondary">
                                                We’ll save your uploads and result files in a private team project where
                                                you’re an administrator. Reference masks and evaluation processing stay
                                                in a separate restricted project.
                                            </Typography>
                                        </Stack>
                                    )}
                                </>
                            ) : (
                                <EvaluationActivity
                                    key={viewingId}
                                    batches={viewedBatch ? [viewedBatch] : []}
                                    preferredId={viewingId}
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
                                                        if (
                                                            (row.provider === 'local' && !file) ||
                                                            (row.labelRequired && !label)
                                                        ) {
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
                            )}
                        </DialogContent>
                        <DialogActions
                            sx={{ px: 3, py: 1.5, gap: 1.5, justifyContent: 'space-between', flexWrap: 'wrap' }}
                        >
                            <Typography variant="caption" color="text.secondary" sx={{ flex: '1 1 180px' }}>
                                {busy
                                    ? 'Keep this browser tab open while your files upload.'
                                    : modal === 'submission'
                                      ? 'Your draft stays here while this page is open.'
                                      : viewedBatch?.files?.some((file) => file.status === 'awaiting_upload')
                                        ? 'Open View files to finish any pending uploads.'
                                        : viewedBatch?.status === 'complete'
                                          ? 'Your results are saved in your evaluation history.'
                                          : 'You can close this window and check back for updates.'}
                            </Typography>
                            {modal === 'submission' ? (
                                <Stack direction="row" spacing={1} sx={{ flexShrink: 0, ml: 'auto' }}>
                                    {step > 0 && (
                                        <Button disabled={locked} onClick={() => setStep(step - 1)}>
                                            {step === 2 ? 'Back to files' : 'Back'}
                                        </Button>
                                    )}
                                    <Button
                                        variant="contained"
                                        endIcon={step === 1 ? <ArrowRight size={16} /> : undefined}
                                        disabled={
                                            locked ||
                                            (step === 0
                                                ? !team.trim() || !description.trim() || !accessAllowed
                                                : step === 1
                                                  ? !filesReady
                                                  : !ready)
                                        }
                                        onClick={() => (step < 2 ? setStep(step + 1) : void start())}
                                    >
                                        {busy
                                            ? 'Working…'
                                            : step === 0
                                              ? 'Continue'
                                              : step === 1
                                                ? 'Review submission'
                                                : 'Start validation'}
                                    </Button>
                                </Stack>
                            ) : (
                                <Button
                                    onClick={() => {
                                        setModalOpen(false);
                                        setView('leaderboard');
                                    }}
                                    sx={{ flexShrink: 0 }}
                                >
                                    Back to leaderboard
                                </Button>
                            )}
                        </DialogActions>
                    </Dialog>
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
                            <InputImagesDownload />
                            <Box sx={{ mt: 3 }}>
                                <SubmissionInstructions aliases={config.data?.anonymousSubjects || []} />
                            </Box>
                        </DialogContent>
                    </Dialog>
                </Stack>
            </Box>
        </ThemeProvider>
    );
}
