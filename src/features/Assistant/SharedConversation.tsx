import axiosInstance from '@/axios.config';
import Skai from '@/assets/skai.svg?react';
import { userQueries } from '@/hooks/userQueries';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ChatContent from './components/ChatContent';
import PanelArea from './components/PanelArea';
import { ReadOnlyAssistantProvider } from './contexts/AssistantContext';
import { IPanel } from './contexts/AssistantContext.types';
import { aggregateReasoningHistory, replayPanels } from './hooks/useAssistant';
import { normalizeSession } from './normalize';

function SharedConversation() {
    const { shareToken } = useParams<{ shareToken: string }>();
    const {
        data: session,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['shared-session', shareToken],
        queryFn: async () => {
            const res = await axiosInstance.get(`${import.meta.env.VITE_ASSISTANT_API_URL}/shared/${shareToken}`);
            return normalizeSession(res.data?.session ?? res.data);
        },
        enabled: !!shareToken,
        retry: false,
    });

    const { data: sharedBy } = useQuery(userQueries.detail(session?.user));

    // Same history processing as the live view: reasoning steps aggregated, provenance attached
    const messages = useMemo(() => aggregateReasoningHistory(session?.history ?? []), [session]);

    const [panels, setPanels] = useState<IPanel[]>([]);
    useEffect(() => {
        setPanels(replayPanels(session?.history ?? []));
    }, [session]);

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
    const sharedByName = sharedBy?.fullname ?? sharedBy?.username;

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'row',
                height: '100vh',
                backgroundColor: '#11161f',
                color: 'common.white',
                overflow: 'hidden',
            }}
        >
            {/* Chat column */}
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: '2rem', pt: '1.5rem', flexShrink: 0 }}>
                    <Skai style={{ width: '2.5rem', height: '2.5rem' }} />
                    <Box>
                        <Typography variant="h6">{session?.name || 'Shared Conversation'}</Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                            {sharedByName ? `Shared by ${sharedByName} • Read only` : 'Read only'}
                        </Typography>
                    </Box>
                </Box>

                {isLoading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
                        <CircularProgress size={32} />
                    </Box>
                )}

                {isError && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            This shared conversation could not be found or is no longer available.
                        </Typography>
                    </Box>
                )}

                {session && messages.length === 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            No messages in this conversation
                        </Typography>
                    </Box>
                )}

                {messages.length > 0 && (
                    <Box
                        sx={{ flex: 1, overflow: 'auto', m: '2rem', p: '2rem', pt: '1rem' }}
                        className="sleek-scrollbar"
                    >
                        <ReadOnlyAssistantProvider overrides={overrides}>
                            <ChatContent messages={messages} loadingNextMessage={false} />
                        </ReadOnlyAssistantProvider>
                    </Box>
                )}
            </Box>

            {/* Panel area — same dark theming as the live view */}
            {hasPanels && (
                <Box
                    sx={{
                        width: '40%',
                        minWidth: 0,
                        flexShrink: 0,
                        overflow: 'hidden',
                        borderLeft: '1px solid',
                        '--mui-palette-background-paper': '#1a2030',
                        '--mui-palette-grey-100': '#222a3a',
                        '--mui-palette-grey-200': '#2d3748',
                        '--mui-palette-grey-300': '#3a4660',
                        '--mui-palette-grey-900': '#e2e8f0',
                        '--mui-palette-text-primary': '#e2e8f0',
                        '--mui-palette-text-secondary': '#a0aec0',
                        '--mui-palette-action-hover': 'rgba(255, 255, 255, 0.06)',
                        backgroundColor: '#0c1117',
                        borderColor: 'rgba(255, 255, 255, 0.08)',
                        color: '#e2e8f0',
                    }}
                >
                    <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />
                </Box>
            )}
        </Box>
    );
}

export default SharedConversation;
