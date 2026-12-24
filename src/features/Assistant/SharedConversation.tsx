import Skai from '@/assets/skai.svg?react';
import { assistantQueries } from '@/domains/assistant/assistantQueries';
import { userQueries } from '@/domains/user/userQueries';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ChatContent from '@/domains/assistantChat/ChatContent';
import AppView from './components/AppView';
import PanelArea from './components/PanelArea';
import useAppLayout from './hooks/useAppLayout';
import { ReadOnlyAssistantProvider } from '@/domains/assistantChat/AssistantContext';
import { IPanel } from '@/domains/assistant/Assistant.model';
import { aggregateReasoningHistory, replayPanels } from '@/domains/assistant/useAssistant.helpers';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function SharedConversation() {
    const { shareToken } = useParams<{ shareToken: string }>();
    const { data: session, isLoading, isError } = useQuery(assistantQueries.shared(shareToken));

    const { data: sharedBy } = useQuery(userQueries.detail(session?.user));

    // Same history processing as the live view: reasoning steps aggregated, provenance attached
    const messages = useMemo(() => aggregateReasoningHistory(session?.history ?? []), [session]);

    const [prevSession, setPrevSession] = useState(session);
    const [panels, setPanels] = useState<IPanel[]>(() => replayPanels(session?.history ?? []));
    if (session !== prevSession) {
        setPrevSession(session);
        setPanels(replayPanels(session?.history ?? []));
    }

    const [focusedPanel, setFocusedPanel] = useState<{ id: string; nonce: number } | null>(null);
    const focusPanel = useCallback((id: string) => {
        setFocusedPanel((prev) => ({ id, nonce: (prev?.id === id ? prev.nonce : 0) + 1 }));
    }, []);
    const removePanel = useCallback((id: string) => {
        setPanels((prev) => prev.filter((p) => p.id !== id));
    }, []);
    const addPanel = useCallback((panel: IPanel) => {
        setPanels((prev) => [...prev.filter((p) => p.id !== panel.id), panel]);
    }, []);

    const overrides = useMemo(
        () => ({ panels, focusPanel, removePanel, addPanel }),
        [panels, focusPanel, removePanel, addPanel]
    );

    const hasPanels = panels.length > 0;
    const { appPanel, isNarrow, setNarrowPane, showChat, showPanels } = useAppLayout(panels);
    const sharedByName = sharedBy?.fullname ?? sharedBy?.username;

    return (
        <Stack direction="row" sx={{ height: '100vh', bgcolor: 'background.default', overflow: 'hidden' }}>
            {/* Chat column */}
            {/* beside an app the chat is a column: about 30%, within 360-560px */}
            <Stack
                sx={{
                    display: showChat ? 'flex' : 'none',
                    ...(appPanel && !isNarrow
                        ? { width: '30%', minWidth: 360, maxWidth: 560, flexShrink: 0 }
                        : { flex: 1, minWidth: 0 }),
                }}
            >
                <Stack
                    direction="row"
                    spacing={1.5}
                    useFlexGap
                    alignItems="center"
                    sx={{ px: '2rem', pt: '1.5rem', flexShrink: 0 }}
                >
                    <Box component={Skai} sx={{ width: '2.5rem', height: '2.5rem' }} />
                    <Box>
                        <Typography variant="h6">{session?.name || 'Shared Conversation'}</Typography>
                        <Typography variant="caption" color="text.secondary">
                            {sharedByName ? `Shared by ${sharedByName} • Read only` : 'Read only'}
                        </Typography>
                    </Box>
                    {isNarrow && appPanel && (
                        <Button size="small" onClick={() => setNarrowPane('app')} sx={{ ml: 'auto' }}>
                            Show {appPanel.title}
                        </Button>
                    )}
                </Stack>

                {isLoading && (
                    <Stack alignItems="center" sx={{ pt: 8 }}>
                        <CircularProgress size={32} />
                    </Stack>
                )}

                {isError && (
                    <Stack alignItems="center" sx={{ pt: 8 }}>
                        <Typography variant="body2" color="text.secondary">
                            This shared conversation could not be found or is no longer available.
                        </Typography>
                    </Stack>
                )}

                {session && messages.length === 0 && (
                    <Stack alignItems="center" sx={{ pt: 8 }}>
                        <Typography variant="body2" color="text.secondary">
                            No messages in this conversation
                        </Typography>
                    </Stack>
                )}

                {messages.length > 0 && (
                    <Box
                        sx={{
                            ...sleekScrollbarSx,
                            flex: 1,
                            overflow: 'auto',
                            ...(appPanel ? { m: '1rem', p: '1rem' } : { m: '2rem', p: '2rem' }),
                            pt: '1rem',
                        }}
                    >
                        <ReadOnlyAssistantProvider overrides={overrides}>
                            <ChatContent messages={messages} loadingNextMessage={false} />
                        </ReadOnlyAssistantProvider>
                    </Box>
                )}
            </Stack>

            {/* Panel area */}
            {hasPanels && showPanels && (
                <Box
                    sx={{
                        ...(appPanel ? { flex: 1 } : { width: '40%', flexShrink: 0 }),
                        minWidth: 0,
                        overflow: 'hidden',
                        borderLeft: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    {appPanel ? (
                        <AppView
                            panels={panels}
                            onClosePanel={removePanel}
                            focusedPanel={focusedPanel}
                            onShowChat={isNarrow ? () => setNarrowPane('chat') : undefined}
                        />
                    ) : (
                        <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />
                    )}
                </Box>
            )}
        </Stack>
    );
}

export default SharedConversation;
