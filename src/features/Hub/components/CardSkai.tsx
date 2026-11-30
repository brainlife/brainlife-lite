import PageSection from '@/components/Layout/PageSection';
import { SkaiLocationState } from '@/features/Assistant/contexts/AssistantContext.types';
import { assistantQueries } from '@/features/Assistant/hooks/assistantQueries';
import { IconButton, InputAdornment, Link, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { KeyboardEvent, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

const RECENT = 3;

function formatWhen(date: string | undefined) {
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toDateString() === new Date().toDateString()
        ? 'today'
        : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Ask SKAI from the dashboard, and pick up one of the last conversations. */
function CardSkai() {
    const navigate = useNavigate();
    const [message, setMessage] = useState('');
    const { data: sessions = [] } = useQuery(assistantQueries.sessions());
    const recent = [...sessions]
        .sort((a, b) => new Date(b.updatedAt ?? 0).valueOf() - new Date(a.updatedAt ?? 0).valueOf())
        .slice(0, RECENT);

    const openAgent = () => {
        const prompt = message.trim();
        if (!prompt) return;
        navigate('/skai', { state: { id: uuidv4(), prompt } satisfies SkaiLocationState });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            openAgent();
        }
    };

    return (
        <PageSection
            title="Ask SKAI"
            action={
                <Link component={RouterLink} to="/skai?history" variant="body2" underline="hover">
                    History
                </Link>
            }
        >
            <Stack spacing={1}>
                <TextField
                    fullWidth
                    multiline
                    maxRows={3}
                    size="small"
                    placeholder="Ask about your projects, data or runs…"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={handleKeyDown}
                    slotProps={{
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        aria-label="Ask SKAI"
                                        onClick={openAgent}
                                        disabled={!message.trim()}
                                    >
                                        <Send size={16} />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                {recent.length > 0 && (
                    <Stack spacing={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            Recent conversations
                        </Typography>
                        {recent.map((session) => (
                            <Stack
                                key={session.id}
                                direction="row"
                                spacing={1}
                                justifyContent="space-between"
                                alignItems="baseline"
                            >
                                <Link
                                    component={RouterLink}
                                    to={`/skai/${session.id}`}
                                    variant="data"
                                    underline="hover"
                                    noWrap
                                >
                                    {session.name || 'Untitled conversation'}
                                </Link>
                                <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                                    {formatWhen(session.updatedAt ?? session.createdAt)}
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                )}
            </Stack>
        </PageSection>
    );
}

export default CardSkai;
