import { ReactNode, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    Drawer,
    IconButton,
    LinearProgress,
    Link,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import {
    ArrowUpRight,
    Check,
    CheckCheck,
    ChevronRight,
    ChevronDown,
    CircleAlert,
    Files,
    FolderCheck,
    Layers3,
    Settings,
    Upload,
    X,
} from 'lucide-react';
import { Batch, Submission, TERMINAL, engineApi, engineError } from '@/domains/validation/validationEngine';

import MetricResults from './MetricResults';

const phases = [
    { label: 'Upload', icon: Upload },
    { label: 'Check', icon: FolderCheck },
    { label: 'Evaluate', icon: Settings },
    { label: 'Combine', icon: Layers3 },
    { label: 'Results', icon: CheckCheck },
];
const fileLabels: Record<string, string> = {
    provisioning: 'Getting ready',
    awaiting_upload: 'Upload needed',
    queued: 'Waiting to check',
    importing: 'Checking file',
    staging: 'Getting ready',
    evaluating: 'Evaluating',
    archiving: 'Saving scores',
    complete: 'Done',
    failed: 'Needs attention',
    needs_attention: 'Needs attention',
};
const motion = {
    '@keyframes engineRotate': { to: { transform: 'rotate(360deg)' } },
    animation: 'engineRotate 9s linear infinite',
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};
function phaseOf(batch: Batch) {
    if (batch.status === 'complete') return 4;
    if (batch.status === 'archiving') return 4;
    if (
        batch.status === 'aggregating' ||
        (batch.files?.length && batch.files.every((file) => file.status === 'complete'))
    )
        return 3;
    if (!batch.files?.length || batch.files.some((file) => file.status === 'awaiting_upload')) return 0;
    if (batch.files.some((file) => ['queued', 'importing', 'staging', 'provisioning'].includes(file.status))) return 1;
    return 2;
}
export default function EvaluationActivity({
    batches,
    preferredId,
    loading,
    error,
    busy,
    progress,
    uploadErrors,
    resume,
}: {
    batches: Batch[];
    preferredId?: string;
    loading: boolean;
    error?: string;
    busy: boolean;
    progress: Record<string, number>;
    uploadErrors: Record<string, string>;
    resume: (file: Submission) => ReactNode;
}) {
    const [selected, setSelected] = useState('');
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [issuesOnly, setIssuesOnly] = useState(false);
    const cache = useQueryClient();
    const [retryingId, setRetryingId] = useState('');
    const [retryError, setRetryError] = useState<{ id: string; message: string }>();
    useEffect(() => {
        if (preferredId) setSelected(preferredId);
    }, [preferredId]);
    const batch =
        batches.find((row) => row.id === selected) || batches.find((row) => !TERMINAL.has(row.status)) || batches[0];
    const files = batch?.files || [];
    const done = files.filter((file) => ['complete', 'archiving'].includes(file.status) || file.storageRecovery).length;
    const issues = files.filter((file) => ['failed', 'needs_attention'].includes(file.status) || uploadErrors[file.id]);
    const waiting = files.filter((file) => file.status === 'awaiting_upload').length;
    const failed =
        !!batch &&
        !batch.storageRecovery?.retryRequested &&
        (['failed', 'needs_attention'].includes(batch.status) || issues.length > 0);
    const complete = batch?.status === 'complete';
    const recovering =
        !!batch?.storageRecovery && ['waiting', 'retrying', 'ready'].includes(batch.storageRecovery.state);
    const storageStopped = !!batch?.storageRecovery && ['exhausted', 'blocked'].includes(batch.storageRecovery.state);
    const retryStorage = async () => {
        if (!batch || retryingId) return;
        setRetryingId(batch.id);
        setRetryError(undefined);
        try {
            await engineApi.retryStorage(batch.id);
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches'] });
        } catch (err) {
            setRetryError({ id: batch.id, message: engineError(err) });
        } finally {
            setRetryingId('');
        }
    };
    const phase = batch ? phaseOf(batch) : -1;
    const uploaded = files.filter((file) => !['provisioning', 'awaiting_upload'].includes(file.status)).length;
    const uploadedProgress =
        uploaded +
        files
            .filter((file) => file.status === 'awaiting_upload')
            .reduce((sum, file) => sum + (progress[file.id] || 0) / 100, 0);
    const title = !batch
        ? 'Ready when you are'
        : recovering
          ? 'Retrying result storage'
          : storageStopped
            ? 'We couldn’t finish saving your results'
            : failed
              ? 'Your submission needs attention'
              : complete
                ? 'Your results are ready'
                : batch.status === 'provisioning'
                  ? 'Preparing your submission'
                  : waiting
                    ? busy && files.some((file) => progress[file.id] !== undefined)
                        ? 'Uploading your predictions'
                        : 'Waiting for your files'
                    : phase === 1
                      ? 'Checking your predictions'
                      : phase === 2
                        ? done === batch.fileCount
                            ? 'Saving evaluation results'
                            : 'Evaluating your predictions'
                        : phase === 3
                          ? 'Combining your scores'
                          : 'Saving your results';
    const subtitle = !batch
        ? 'Submit your predictions to follow every stage here.'
        : recovering
          ? 'Completed evaluations are kept. We’ll continue automatically when the results are saved.'
          : storageStopped
            ? batch.storageRecovery?.canRetry
                ? 'Automatic retries did not finish saving the results. Try again below; no new upload is needed.'
                : 'Contact support with the submission ID below. Your completed evaluations are kept; no new upload is needed.'
            : failed
              ? 'Open the file details to see what needs fixing. Completed work is kept.'
              : complete
                ? 'Your scores are saved. Compare your team’s latest complete result on the leaderboard.'
                : waiting
                  ? 'Keep this page open until all uploads finish.'
                  : phase === 1
                    ? 'We’re checking each file before evaluation.'
                    : phase === 2
                      ? done === batch.fileCount
                          ? 'The evaluations are complete. We’re saving each result before combining the scores.'
                          : 'Files may be queued or running. Scores appear as they finish.'
                      : phase === 3
                        ? 'We’re calculating your average scores across all images.'
                        : 'We’re saving the final scores to your team’s project.';
    const visible = files.filter(
        (file) =>
            (!issuesOnly || issues.some((issue) => issue.id === file.id)) &&
            file.filename.toLowerCase().includes(search.toLowerCase())
    );
    return (
        <Paper
            component="section"
            aria-label="Evaluation progress"
            variant="outlined"
            sx={{
                p: 0,
                border: 0,
                borderRadius: 3,
                minWidth: 0,
                order: { xs: batches.length ? -1 : 0, lg: 0 },
            }}
        >
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                <Typography
                    variant="overline"
                    color="text.secondary"
                    sx={{ fontSize: '0.65rem', letterSpacing: '.1em' }}
                >
                    {complete ? 'Evaluation complete' : 'Evaluation progress'}
                </Typography>
                <Chip
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem', flexShrink: 0 }}
                    label={error ? 'Updates paused' : loading ? 'Loading' : complete ? 'Saved' : 'Auto-updating'}
                    icon={
                        <Box
                            component="span"
                            sx={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                bgcolor: error ? 'warning.main' : 'success.main',
                                ml: '10px !important',
                            }}
                        />
                    }
                />
            </Stack>
            {error && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                    {error} Saved progress is still shown.
                </Alert>
            )}
            {loading && <LinearProgress sx={{ mt: 2 }} aria-label="Loading evaluations" />}
            {batches.length > 1 && (
                <TextField
                    select
                    fullWidth
                    size="small"
                    label="Submission"
                    value={batch?.id || ''}
                    onChange={(event) => {
                        setSelected(event.target.value);
                        setSearch('');
                        setIssuesOnly(false);
                    }}
                    sx={{ mt: 2 }}
                >
                    {batches.map((row) => (
                        <MenuItem key={row.id} value={row.id}>
                            {row.team} ·{' '}
                            {new Date(row.createdAt).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            })}{' '}
                            · {row.status === 'complete' ? 'Complete' : fileLabels[row.status] || 'In progress'}
                        </MenuItem>
                    ))}
                </TextField>
            )}
            <Stack direction="row" spacing={2} alignItems="center" sx={{ py: 3 }}>
                <Box
                    sx={{
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: failed ? 'error.main' : complete ? 'success.main' : 'action.hover',
                        color: failed || complete ? 'white' : 'primary.main',
                    }}
                >
                    {failed ? (
                        <CircleAlert size={25} />
                    ) : complete ? (
                        <CheckCheck size={27} />
                    ) : (
                        <Box sx={batch && !waiting ? motion : {}}>
                            <Settings size={28} />
                        </Box>
                    )}
                </Box>
                <Box minWidth={0} role="status" aria-live="polite">
                    <Typography fontWeight={750} fontSize="1.15rem">
                        {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {subtitle}
                    </Typography>
                </Box>
            </Stack>
            {failed && batch?.message && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {batch.message}
                </Alert>
            )}
            {batch?.storageRecovery?.canRetry && (
                <Button
                    variant="contained"
                    size="small"
                    disabled={busy || !!retryingId}
                    onClick={() => void retryStorage()}
                    sx={{ mb: 2 }}
                >
                    {retryingId === batch.id ? 'Requesting retry…' : 'Retry saving results'}
                </Button>
            )}
            {retryError && retryError.id === batch?.id && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {retryError?.message}
                </Alert>
            )}
            {batch && (failed || storageStopped) && (
                <Typography variant="caption" component="p" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                    Submission ID for support:{' '}
                    <Box component="code" sx={{ userSelect: 'all' }}>
                        {batch.id}
                    </Box>
                </Typography>
            )}
            {!complete && (
                <Box
                    component="ol"
                    aria-label="Evaluation stages"
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                        listStyle: 'none',
                        p: 0,
                        m: 0,
                    }}
                >
                    {phases.map(({ label, icon: Icon }, index) => (
                        <Box
                            component="li"
                            key={label}
                            aria-current={phase === index && !complete ? 'step' : undefined}
                            sx={{
                                textAlign: 'center',
                                position: 'relative',
                                '&:not(:last-child)::after': {
                                    content: '""',
                                    position: 'absolute',
                                    height: 2,
                                    bgcolor: index < phase ? 'success.light' : 'divider',
                                    left: 'calc(50% + 21px)',
                                    right: 'calc(-50% + 21px)',
                                    top: 18,
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    position: 'relative',
                                    zIndex: 1,
                                    mx: 'auto',
                                    display: 'grid',
                                    placeItems: 'center',
                                    width: 38,
                                    height: 38,
                                    borderRadius: '50%',
                                    bgcolor:
                                        complete || index < phase
                                            ? 'success.main'
                                            : index === phase
                                              ? failed
                                                  ? 'error.main'
                                                  : 'primary.main'
                                              : 'action.hover',
                                    color: complete || index <= phase ? 'white' : 'text.secondary',
                                }}
                            >
                                {complete || index < phase ? <Check size={18} /> : <Icon size={18} />}
                            </Box>
                            <Typography
                                variant="caption"
                                sx={{
                                    display: 'block',
                                    mt: 1,
                                    fontWeight: index === phase ? 700 : 500,
                                    fontSize: { xs: '0.65rem', sm: '0.75rem' },
                                }}
                            >
                                {label}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}
            {batch ? (
                <>
                    <Box sx={{ mt: 3, mb: 2 }}>
                        <Stack direction="row" justifyContent="space-between" mb={1} gap={1}>
                            <Typography variant="body2" fontWeight={600}>
                                {phase === 0 ? uploaded : done} of {batch.fileCount} files{' '}
                                {phase === 0 ? 'uploaded' : 'evaluated'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {batch.fileCount} predictions
                            </Typography>
                        </Stack>
                        <LinearProgress
                            variant="determinate"
                            value={
                                batch.fileCount
                                    ? Math.min(100, ((phase === 0 ? uploadedProgress : done) / batch.fileCount) * 100)
                                    : 0
                            }
                            color={failed ? 'error' : 'success'}
                            aria-label={phase === 0 ? 'Files uploaded' : 'Files evaluated'}
                            sx={{ height: 6, borderRadius: 4 }}
                        />
                    </Box>
                    <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
                        <Button
                            variant={failed || waiting ? 'contained' : 'outlined'}
                            size="small"
                            startIcon={<Files size={16} />}
                            endIcon={<ChevronRight size={15} />}
                            onClick={() => setOpen(true)}
                        >
                            View files{issues.length ? ` · ${issues.length} need attention` : ''}
                        </Button>
                        {batch.projectId && (
                            <Link
                                component={RouterLink}
                                to={`/projects/${batch.projectId}/data`}
                                sx={{
                                    display: 'inline-flex',
                                    gap: 0.5,
                                    alignItems: 'center',
                                    fontSize: '.8rem',
                                    fontFamily: (theme) => theme.typography.fontFamily,
                                    ml: 'auto',
                                }}
                            >
                                Team project <ArrowUpRight size={14} />
                            </Link>
                        )}
                    </Stack>
                    {complete && (
                        <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="subtitle2" mb={1.5}>
                                Evaluation results
                            </Typography>
                            <MetricResults key={batch.id} batch={batch} />
                        </Box>
                    )}
                </>
            ) : (
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}
                >
                    Your files are checked, evaluated, and combined into one team result. You can return here any time
                    after upload.
                </Typography>
            )}
            {batch && (
                <Accordion
                    disableGutters
                    elevation={0}
                    sx={{ mt: 3, borderTop: '1px solid', borderColor: 'divider', '&::before': { display: 'none' } }}
                >
                    <AccordionSummary expandIcon={<ChevronDown size={16} />} sx={{ px: 0 }}>
                        <Typography variant="body2" fontWeight={600}>
                            Method & submission details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: 0 }}>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                            {batch.description || 'No method description provided.'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" mt={2}>
                            Submitted {new Date(batch.createdAt).toLocaleString()}
                        </Typography>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            Submission ID: {batch.id}
                        </Typography>
                    </AccordionDetails>
                </Accordion>
            )}
            <Drawer
                sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
                anchor="right"
                open={open}
                onClose={() => setOpen(false)}
                PaperProps={{
                    sx: {
                        width: { xs: '100%', sm: 600 },
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                        overflow: 'hidden',
                        p: 3,
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                    },
                }}
            >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ flexShrink: 0 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Submission files
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                            {batch?.team} · {done} of {batch?.fileCount} evaluated
                        </Typography>
                    </Box>
                    <IconButton aria-label="Close file details" onClick={() => setOpen(false)}>
                        <X />
                    </IconButton>
                </Stack>
                {batch?.storageRecovery?.canRetry && (
                    <Button
                        variant="contained"
                        size="small"
                        disabled={busy || !!retryingId}
                        onClick={() => void retryStorage()}
                        sx={{ mt: 2, alignSelf: 'flex-start', flexShrink: 0 }}
                    >
                        {retryingId === batch.id ? 'Requesting retry…' : 'Retry saving results'}
                    </Button>
                )}
                {retryError && retryError.id === batch?.id && (
                    <Alert severity="error" sx={{ mt: 2, flexShrink: 0 }}>
                        {retryError.message}
                    </Alert>
                )}
                {batch && (failed || storageStopped) && (
                    <Typography variant="caption" sx={{ mt: 1, overflowWrap: 'anywhere', flexShrink: 0 }}>
                        Submission ID for support:{' '}
                        <Box component="code" sx={{ userSelect: 'all' }}>
                            {batch.id}
                        </Box>
                    </Typography>
                )}
                <TextField
                    size="small"
                    label="Find a file"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    sx={{ mt: 3, mb: 2, flexShrink: 0 }}
                />
                <Stack direction="row" gap={1} mb={2} sx={{ flexShrink: 0 }}>
                    <Chip
                        label={`All files (${files.length})`}
                        variant={issuesOnly ? 'outlined' : 'filled'}
                        onClick={() => setIssuesOnly(false)}
                    />
                    <Chip
                        label={`Needs attention (${issues.length})`}
                        variant={issuesOnly ? 'filled' : 'outlined'}
                        onClick={() => setIssuesOnly(true)}
                    />
                </Stack>
                <Stack spacing={1.5} sx={{ flex: 1, overflowY: 'auto', minHeight: 0, pb: 1 }}>
                    {visible.map((file) => (
                        <Paper key={file.id} variant="outlined" sx={{ p: 2, borderRadius: 2, flexShrink: 0 }}>
                            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                                <Typography variant="caption" color="text.secondary">
                                    sub-{file.filenameSubject || file.subject}
                                </Typography>
                                <Chip
                                    size="small"
                                    label={
                                        file.storageRecovery &&
                                        ['waiting', 'retrying', 'ready'].includes(file.storageRecovery.state)
                                            ? 'Retrying storage'
                                            : fileLabels[file.status] || 'In progress'
                                    }
                                    color={
                                        file.status === 'complete'
                                            ? 'success'
                                            : ['failed', 'needs_attention'].includes(file.status) ||
                                                uploadErrors[file.id]
                                              ? 'error'
                                              : 'default'
                                    }
                                />
                            </Stack>
                            <Typography variant="body2" sx={{ overflowWrap: 'anywhere', my: 1 }}>
                                {file.filename}
                            </Typography>
                            {file.status === 'awaiting_upload' && progress[file.id] !== undefined && (
                                <>
                                    <LinearProgress
                                        variant="determinate"
                                        value={progress[file.id]}
                                        aria-label={`Upload progress for ${file.filename}`}
                                    />
                                    <Typography variant="caption">
                                        {progress[file.id] === 100
                                            ? 'Finishing upload…'
                                            : `Uploaded ${progress[file.id]}%`}
                                    </Typography>
                                </>
                            )}
                            {(uploadErrors[file.id] || ['failed', 'needs_attention'].includes(file.status)) && (
                                <Alert severity="error" sx={{ mt: 1 }}>
                                    {uploadErrors[file.id] ||
                                        file.message ||
                                        'An administrator can help with this file.'}
                                </Alert>
                            )}
                            {file.storageRecovery &&
                                ['waiting', 'retrying', 'ready'].includes(file.storageRecovery.state) && (
                                    <Typography variant="body2" color="text.secondary">
                                        Evaluation complete. We’re retrying result storage; no new upload is needed.
                                    </Typography>
                                )}
                            {resume(file)}
                        </Paper>
                    ))}
                    {!visible.length && (
                        <Typography color="text.secondary" py={3}>
                            No files match this view.
                        </Typography>
                    )}
                </Stack>
            </Drawer>
        </Paper>
    );
}
