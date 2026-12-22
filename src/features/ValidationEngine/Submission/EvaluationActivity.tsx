import { ReactNode, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    LinearProgress,
    Link,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { ArrowUpRight, ChevronDown, ChevronRight, Files } from 'lucide-react';
import { Batch, Submission, TERMINAL } from '@/domains/validation/validationEngine';
import { deriveActivity, fileLabels } from '@/features/ValidationEngine/evaluationProgress.helpers';
import { useRetryBatchStorage } from '@/features/ValidationEngine/Submission/useRetryBatchStorage';
import MetricResults from '@/features/ValidationEngine/MetricResults';
import ActivityFilesDrawer from './ActivityFilesDrawer';
import ActivityStatus from './ActivityStatus';

function updateLabel(loading: boolean, complete: boolean, error?: string) {
    if (error) return 'Updates paused';
    if (loading) return 'Loading';
    return complete ? 'Saved' : 'Auto-updating';
}

export default function EvaluationActivity({
    batches,
    preferredId,
    loading,
    error,
    busy,
    progress,
    uploadErrors,
    renderResume,
}: {
    batches: Batch[];
    preferredId?: string;
    loading: boolean;
    error?: string;
    busy: boolean;
    progress: Record<string, number>;
    uploadErrors: Record<string, string>;
    renderResume: (file: Submission) => ReactNode;
}) {
    const [selected, setSelected] = useState(preferredId ?? '');
    const [prevPreferredId, setPrevPreferredId] = useState(preferredId);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [issuesOnly, setIssuesOnly] = useState(false);
    if (prevPreferredId !== preferredId) {
        setPrevPreferredId(preferredId);
        if (preferredId) setSelected(preferredId);
    }
    const batch =
        batches.find((row) => row.id === selected) || batches.find((row) => !TERMINAL.has(row.status)) || batches[0];
    const view = deriveActivity({ batch, busy, progress, uploadErrors });
    const retry = useRetryBatchStorage(batch);
    const { done, issues, waiting, failed, complete, phase, uploaded, uploadedProgress } = view;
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
                    label={updateLabel(loading, complete, error)}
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
            <ActivityStatus batch={batch} view={view} busy={busy} retry={retry} />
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
            <ActivityFilesDrawer
                open={open}
                onClose={() => setOpen(false)}
                batch={batch}
                view={view}
                busy={busy}
                retry={retry}
                progress={progress}
                uploadErrors={uploadErrors}
                renderResume={renderResume}
                search={search}
                onSearchChange={setSearch}
                issuesOnly={issuesOnly}
                onIssuesOnlyChange={setIssuesOnly}
            />
        </Paper>
    );
}
