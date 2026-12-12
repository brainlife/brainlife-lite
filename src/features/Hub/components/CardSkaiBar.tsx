import { SkaiIcon } from '@/ui/SkaiIcon';
import { useAssistantContext } from '@/features/Assistant/contexts/AssistantContext';
import { EMessageType } from '@/features/Assistant/contexts/AssistantContext.types';
import { appQueries } from '@/domains/app/appQueries';
import { Box, Chip, IconButton, InputAdornment, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { KeyboardEvent, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { skaiSuggestions } from '../Hub.helpers';
import useDashboardRuns from '@/domains/task/useDashboardRuns';

function formatWhen(date: string | undefined) {
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toDateString() === new Date().toDateString()
        ? 'today'
        : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Ask SKAI from the top of the dashboard: a large input, suggested questions, and the last conversation. Answers open
 * in the side panel; while it is open the bar shrinks to one line.
 */
function CardSkaiBar({
    userId,
    panelOpen,
    onOpenPanel,
}: {
    userId: string | undefined;
    panelOpen: boolean;
    onOpenPanel: () => void;
}) {
    const [message, setMessage] = useState('');
    const { sessions, sendMessage, loadSession } = useAssistantContext();
    const latest = [...sessions].sort(
        (a, b) => new Date(b.updatedAt ?? 0).valueOf() - new Date(a.updatedAt ?? 0).valueOf()
    )[0];
    const { failures } = useDashboardRuns('recent', userId);
    // same services as Needs your attention, so the app names come from one request
    const services = useMemo(() => [...new Set(failures.map((failure) => failure.service))], [failures]);
    const { data: apps = [] } = useQuery(appQueries.byGithubServices.services(services));
    const latestFailure = failures[0];
    const latestFailedApp = latestFailure ? apps.find((app) => app.github === latestFailure.service)?.name : undefined;
    const suggestions = skaiSuggestions(latestFailedApp);

    const ask = (text: string) => {
        const prompt = text.trim();
        if (!prompt) return;
        sendMessage(EMessageType.TEXT, prompt);
        setMessage('');
        onOpenPanel();
    };

    const continueLatest = () => {
        if (!latest) return;
        void loadSession(latest.id);
        onOpenPanel();
    };

    if (panelOpen) {
        return (
            <Paper elevation={0} sx={{ px: 2, py: 1, border: 1, borderColor: 'primary.main' }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <Box sx={{ display: 'flex', color: 'primary.main' }}>
                        <SkaiIcon size={18} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                        SKAI is answering in the panel on the right
                    </Typography>
                </Stack>
            </Paper>
        );
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            ask(message);
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 2, border: 1, borderColor: 'primary.main' }}>
            <Stack spacing={1.5}>
                <Stack direction="row" alignItems="center" spacing={1} useFlexGap flexWrap="wrap">
                    <Box sx={{ display: 'flex', color: 'primary.main' }}>
                        <SkaiIcon size={22} />
                    </Box>
                    <Typography variant="h6" component="h2">
                        Ask SKAI
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        about your projects, data and runs
                    </Typography>
                    <Stack direction="row" spacing={2} sx={{ ml: 'auto', minWidth: 0 }}>
                        {latest && (
                            <Link
                                component="button"
                                type="button"
                                onClick={continueLatest}
                                variant="body2"
                                underline="hover"
                                noWrap
                            >
                                Continue: {latest.name || 'Untitled conversation'} ·{' '}
                                {formatWhen(latest.updatedAt ?? latest.createdAt)}
                            </Link>
                        )}
                        <Link component={RouterLink} to="/skai?history" variant="body2" underline="hover">
                            History
                        </Link>
                    </Stack>
                </Stack>
                <TextField
                    fullWidth
                    multiline
                    variant="filled"
                    hiddenLabel
                    maxRows={4}
                    placeholder="Ask anything, e.g. which of my runs failed this week, and why?"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={handleKeyDown}
                    slotProps={{
                        htmlInput: { 'aria-label': 'Ask SKAI' },
                        input: {
                            disableUnderline: true,
                            sx: { fontSize: 'body1.fontSize', py: 1.5, borderRadius: 3, alignItems: 'flex-end' },
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        aria-label="Send to SKAI"
                                        color="primary"
                                        onClick={() => ask(message)}
                                        disabled={!message.trim()}
                                    >
                                        <Send size={18} />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {suggestions.map((suggestion) => (
                        <Chip
                            key={suggestion}
                            label={suggestion}
                            variant="outlined"
                            size="small"
                            onClick={() => ask(suggestion)}
                        />
                    ))}
                </Stack>
            </Stack>
        </Paper>
    );
}

export default CardSkaiBar;
