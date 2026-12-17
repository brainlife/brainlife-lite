import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { commandPreview, Direction, DisplayMode, Subject } from './review';
import { useReviewSession } from './hooks/useReviewSession';

export default function ReviewControls({ session }: { session: ReturnType<typeof useReviewSession> }) {
    const {
        config,
        submission,
        setSubmission,
        subject,
        setSubject,
        direction,
        setDirection,
        mode,
        setMode,
        busy,
        stopping,
        progress,
        error,
        url,
        taskId,
        selectionError,
        pair,
        scene,
        locked,
        handleReviewLaunch,
        handleSessionReconnect,
        handleSessionStop,
    } = session;

    return (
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
                        <Box component="pre" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 12 }}>
                            {commandPreview(scene)}
                        </Box>
                    </Box>
                )}
                {selectionError && <Alert severity="warning">{selectionError}</Alert>}
                {error && <Alert severity="error">{error}</Alert>}
                <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Button
                        variant="contained"
                        disabled={locked || !!selectionError}
                        onClick={() => void handleReviewLaunch()}
                    >
                        Open review in FSLeyes
                    </Button>
                    {!!taskId && (
                        <Button onClick={() => void handleSessionStop()} disabled={stopping}>
                            {stopping ? 'Stopping…' : 'Stop session'}
                        </Button>
                    )}
                    {!!taskId && !busy && !url && !!error && pair?.reference.url && (
                        <Button onClick={() => void handleSessionReconnect()} disabled={stopping}>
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
                    Sessions have a one-hour runtime limit. Use Stop session when finished; leaving this page does not
                    stop the worker.
                </Typography>
            </Stack>
        </Paper>
    );
}
