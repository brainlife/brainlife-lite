import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { projectQueries } from '@/domains/project/projectQueries';
import {
    assessmentImages,
    buildScene,
    commandPreview,
    Direction,
    DisplayMode,
    getPair,
    reviewConfigs,
    ReviewConfig,
    Subject,
} from './review';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { blindReview } from './blindReview';
import { discoverSubmissions } from './discoverSubmissions';
import { stopReviewTask, waitForViewer } from '@/domains/task/viewerTask';
import { launchReview } from './launchReview';

export default function CompetitionReview() {
    const { projectId = '' } = useParams();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const config = reviewConfigs[projectId];
    // Reset session state when navigating between projects.
    if (!config)
        return (
            <Alert severity="info" sx={{ mt: 3 }}>
                Competition review is not configured for this project.
            </Alert>
        );
    if (!project) return <CircularProgress sx={{ m: 3 }} />;
    return <LoadReview key={projectId} config={config} groupId={project.group_id} />;
}

function LoadReview({ config, groupId }: { config: ReviewConfig; groupId: number }) {
    const [loaded, setLoaded] = useState<ReviewConfig>();
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (!config.discoverSubmissions) return;
        const controller = new AbortController();
        setError('');
        discoverSubmissions(controller.signal)
            .then((submissions) => {
                if (!controller.signal.aborted) setLoaded({ ...config, submissions });
            })
            .catch((reason) => {
                if (!controller.signal.aborted)
                    setError(
                        config.blindReview
                            ? 'Unable to discover entries. Please retry.'
                            : reason instanceof Error
                              ? reason.message
                              : 'Unable to discover submissions.'
                    );
            });
        return () => controller.abort();
    }, [config, attempt]);
    if (!config.discoverSubmissions) return <ReviewPage config={config} groupId={groupId} />;
    if (error)
        return (
            <Alert
                severity="error"
                sx={{ mt: 3 }}
                action={<Button onClick={() => setAttempt(attempt + 1)}>Retry discovery</Button>}
            >
                {error}
            </Alert>
        );
    if (!loaded)
        return (
            <Stack direction="row" spacing={2} sx={{ py: 3 }}>
                <CircularProgress size={24} />
                <Typography role="status">
                    {config.blindReview ? 'Discovering entries…' : 'Discovering teams and methods…'}
                </Typography>
            </Stack>
        );
    if (!loaded.submissions.length)
        return (
            <Alert severity="info" sx={{ mt: 3 }}>
                No competition results found. Refresh this page after results are uploaded.
            </Alert>
        );
    return <ReviewPage config={loaded} groupId={groupId} />;
}

function ReviewPage({ config: sourceConfig, groupId }: { config: ReviewConfig; groupId: number }) {
    const config = useMemo(() => blindReview(sourceConfig), [sourceConfig]);
    const [submission, setSubmission] = useState(config.submissions[0]?.id || '');
    const [subject, setSubject] = useState<Subject>('M');
    const [direction, setDirection] = useState<Direction>('PSOCT_to_DMRI');
    const [mode, setMode] = useState<DisplayMode>('outline');
    const [busy, setBusy] = useState(false);
    const [stopping, setStopping] = useState(false);
    const [progress, setProgress] = useState('');
    const [error, setError] = useState('');
    const [url, setUrl] = useState('');
    const [taskId, setTaskId] = useState('');
    const controller = useRef<AbortController>();
    useEffect(() => () => controller.current?.abort(), []);

    let selectionError = '';
    let pair: ReturnType<typeof getPair> | undefined;
    try {
        pair = getPair(config, submission, subject, direction);
    } catch (reason) {
        selectionError = reason instanceof Error ? reason.message : 'Invalid review configuration.';
    }
    const submissionLabel = config.submissions.find((item) => item.id === submission)?.label || submission;
    const scene = pair
        ? buildScene(subject, direction, mode, pair.reference.path, pair.result.path, submissionLabel)
        : undefined;
    const inventory = assessmentImages(config);
    const locked = busy || stopping || !!taskId;

    const launch = async () => {
        if (!pair || !scene || locked) return;
        const current = new AbortController();
        controller.current = current;
        setBusy(true);
        setError('');
        setUrl('');
        try {
            const result = await launchReview({
                groupId,
                title: scene.title || config.title,
                ...pair,
                scene,
                signal: current.signal,
                onProgress: setProgress,
                onTask: setTaskId,
            });
            if (!current.signal.aborted) {
                setUrl(result.url);
                setProgress('Viewer desktop is ready.');
            }
        } catch (reason) {
            if (!current.signal.aborted)
                setError(
                    config.blindReview
                        ? 'Unable to open FSLeyes. Stop this session before retrying.'
                        : reason instanceof Error
                          ? reason.message
                          : 'Unable to open FSLeyes.'
                );
        } finally {
            if (!current.signal.aborted) setBusy(false);
        }
    };

    const reconnect = async () => {
        if (!taskId || busy || stopping || !pair?.reference.url) return;
        const current = new AbortController();
        controller.current = current;
        setBusy(true);
        setError('');
        try {
            const nextUrl = await waitForViewer(taskId, current.signal, setProgress);
            if (!current.signal.aborted) {
                setUrl(nextUrl);
                setProgress('Viewer desktop is ready.');
            }
        } catch (reason) {
            if (!current.signal.aborted)
                setError(
                    config.blindReview
                        ? 'Unable to connect to the viewer. Retry the connection or stop this session.'
                        : reason instanceof Error
                          ? reason.message
                          : 'Unable to connect to the viewer.'
                );
        } finally {
            if (!current.signal.aborted) setBusy(false);
        }
    };

    const stop = async () => {
        if (!taskId) return;
        controller.current?.abort();
        setBusy(false);
        setStopping(true);
        setError('');
        try {
            await stopReviewTask(taskId);
            setTaskId('');
            setUrl('');
            setProgress('Session stop requested. You can choose another view.');
        } catch (reason) {
            setError(
                config.blindReview
                    ? 'Unable to stop the session. Please retry.'
                    : reason instanceof Error
                      ? reason.message
                      : 'Unable to stop the session.'
            );
        } finally {
            setStopping(false);
        }
    };

    return (
        <Stack spacing={3} sx={{ py: 3, maxWidth: 1200 }}>
            <Box>
                <Typography variant="h5">{config.title}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Compare a registered result with its reference image using the assessment display settings.
                    {config.discoverSubmissions &&
                        ' Entries are discovered when this page opens. Refresh the page to see new uploads.'}
                </Typography>
            </Box>
            {config.blindReview && (
                <Typography variant="body2">
                    Use the entry code when recording your vote. Each entry keeps the same code across subjects, views,
                    and page refreshes.
                </Typography>
            )}
            <Paper variant="outlined" sx={{ p: 3 }}>
                <Stack spacing={2}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
                        <TextField
                            select
                            label={config.blindReview ? 'Entry' : 'Team / method'}
                            value={submission}
                            disabled={locked}
                            onChange={(event) => setSubmission(event.target.value)}
                        >
                            {config.submissions.map((item) => (
                                <MenuItem key={item.id} value={item.id}>
                                    {item.label}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Subject"
                            value={subject}
                            disabled={locked}
                            onChange={(event) => setSubject(event.target.value as Subject)}
                        >
                            <MenuItem value="M">Subject M</MenuItem>
                            <MenuItem value="V">Subject V</MenuItem>
                        </TextField>
                        <TextField
                            select
                            label="Registration direction"
                            value={direction}
                            disabled={locked}
                            onChange={(event) => setDirection(event.target.value as Direction)}
                        >
                            <MenuItem value="PSOCT_to_DMRI">PSOCT in DMRI space</MenuItem>
                            <MenuItem value="DMRI_to_PSOCT">DMRI in PSOCT space</MenuItem>
                        </TextField>
                        <TextField
                            select
                            label="Display"
                            value={mode}
                            disabled={locked}
                            onChange={(event) => setMode(event.target.value as DisplayMode)}
                        >
                            <MenuItem value="outline">Red outline</MenuItem>
                            <MenuItem value="grayscale">Both grayscale</MenuItem>
                        </TextField>
                    </Box>
                    {pair && (
                        <Box sx={{ overflowWrap: 'anywhere' }}>
                            <Typography variant="subtitle2">{scene?.title}</Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                {scene?.reference.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {config.blindReview ? '' : pair.reference.path}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                                {scene?.result.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {config.blindReview ? '' : pair.result.path}
                            </Typography>
                        </Box>
                    )}
                    {scene && !config.blindReview && (
                        <Box component="details">
                            <Box component="summary" sx={{ cursor: 'pointer' }}>
                                View FSLeyes command
                            </Box>
                            <Box
                                component="pre"
                                sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12 }}
                            >
                                {commandPreview(scene)}
                            </Box>
                        </Box>
                    )}
                    {selectionError && <Alert severity="warning">{selectionError}</Alert>}
                    {error && <Alert severity="error">{error}</Alert>}
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Button variant="contained" disabled={locked || !!selectionError} onClick={() => void launch()}>
                            Open review in FSLeyes
                        </Button>
                        {!!taskId && (
                            <Button onClick={() => void stop()} disabled={stopping}>
                                {stopping ? 'Stopping…' : 'Stop session'}
                            </Button>
                        )}
                        {!!taskId && !busy && !url && !!error && pair?.reference.url && (
                            <Button onClick={() => void reconnect()} disabled={stopping}>
                                Retry connection
                            </Button>
                        )}
                        {busy && <CircularProgress size={20} aria-label="Starting review" />}
                        {!!progress && (
                            <Typography role="status" variant="body2">
                                {progress}
                            </Typography>
                        )}
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                        {pair?.reference.url && 'The selected images download on the viewer worker. '}
                        Sessions have a one-hour runtime limit. Use Stop session when finished; leaving this page does
                        not stop the worker.
                    </Typography>
                </Stack>
            </Paper>
            <Box component="details">
                <Box component="summary" sx={{ cursor: 'pointer' }}>
                    Assessment images ({inventory.length})
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                    Each review opens one reference and one registered result together.
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small" aria-label="Assessment images">
                        <TableHead>
                            <TableRow>
                                {[
                                    'Subject',
                                    'Role',
                                    config.blindReview ? 'Entry' : 'Team / method',
                                    'Image',
                                    ...(!config.blindReview ? ['File'] : []),
                                ].map((label) => (
                                    <TableCell key={label}>{label}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {inventory.map((image, index) => (
                                <TableRow key={index}>
                                    <TableCell>{image.subject}</TableCell>
                                    <TableCell>{image.role}</TableCell>
                                    <TableCell>{image.submission}</TableCell>
                                    <TableCell>{image.image}</TableCell>
                                    {!config.blindReview && (
                                        <TableCell sx={{ overflowWrap: 'anywhere' }}>{image.path}</TableCell>
                                    )}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
            {url && (
                <Stack spacing={1}>
                    <Button href={url} target="_blank" rel="noopener noreferrer" sx={{ alignSelf: 'flex-start' }}>
                        Open desktop in a new tab
                    </Button>
                    <Box
                        component="iframe"
                        src={url}
                        title="Competition FSLeyes desktop"
                        allow="fullscreen"
                        allowFullScreen
                        sx={{ width: '100%', height: '75vh', border: '1px solid', borderColor: 'divider' }}
                    />
                </Stack>
            )}
        </Stack>
    );
}
