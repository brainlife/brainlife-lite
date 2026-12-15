import Skai from '@/assets/skai.svg?react';
import { Box, CircularProgress, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { CirclePlus, History, Send, Share2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import ChatContent from '@/domains/assistant/ChatContent';
import FormPrompt from '@/domains/assistant/FormPrompt';
import PanelArea from './components/PanelArea';
import SessionModal from './components/SessionModal';
import TaskStatusBar from '@/domains/assistant/TaskStatusBar';
import { useAssistantContext } from '@/domains/assistant/AssistantContext';
import { IForm } from '@/domains/assistant/Assistant.model';
import useChatComposer from '@/domains/assistant/useChatComposer';
import { useSnackbar } from 'notistack';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function Assistant() {
    const { enqueueSnackbar } = useSnackbar();
    const {
        startNewChat,
        loadSession,
        deleteSession,
        messages,
        panels,
        removePanel,
        taskStatuses,
        dismissTaskStatus,
        cancelTask,
        isLoading,
        focusedPanel,
        sessions,
        sessionsLoading,
        currentSessionId,
        shareSession,
    } = useAssistantContext();
    const location = useLocation();
    const navigate = useNavigate();
    const { userMessage, setUserMessage, activeForm, loadingNextMessage, handleSubmit, handleFormSubmit } =
        useChatComposer({ location, navigate });
    // /skai?history opens the conversation list, as the dashboard's History link does
    const [searchParams, setSearchParams] = useSearchParams();
    const [modalOpen, setModalOpen] = useState(() => searchParams.has('history'));
    const closeModal = () => {
        setModalOpen(false);
        if (searchParams.has('history')) {
            setSearchParams(
                (params) => {
                    params.delete('history');
                    return params;
                },
                { replace: true }
            );
        }
    };

    // Resizable split between chat and panel area
    const containerRef = useRef<HTMLDivElement>(null);
    const [chatWidthPct, setChatWidthPct] = useState(60);
    const isDividerDragging = useRef(false);
    const dividerStartX = useRef(0);
    const dividerStartPct = useRef(60);

    const handleDividerMouseDown = useCallback(
        (e: React.MouseEvent) => {
            isDividerDragging.current = true;
            dividerStartX.current = e.clientX;
            dividerStartPct.current = chatWidthPct;
            e.preventDefault();
        },
        [chatWidthPct]
    );

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDividerDragging.current || !containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const newPct = ((e.clientX - rect.left) / rect.width) * 100;
            setChatWidthPct(Math.max(20, Math.min(80, newPct)));
        };

        const handleMouseUp = () => {
            isDividerDragging.current = false;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const handleShare = async () => {
        if (!currentSessionId || messages.length === 0) {
            enqueueSnackbar('Start a conversation to share it', { variant: 'info' });
            return;
        }
        try {
            const token = await shareSession();
            if (!token) throw new Error('No share token in response');
            const url = `${window.location.origin}/skai/shared/${token}`;
            if (window.isSecureContext) {
                await navigator.clipboard.writeText(url);
                enqueueSnackbar('Share link copied to clipboard', { variant: 'success' });
            } else {
                enqueueSnackbar(`Share link: ${url}`, { variant: 'info' });
            }
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Could not create share link', { variant: 'error' });
        }
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    const handleSessionDelete = (id: string) => {
        deleteSession(id).catch((error: unknown) => {
            console.error(error);
            enqueueSnackbar('Could not delete conversation', { variant: 'error' });
        });
    };

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const hasPanels = panels.length > 0;

    if (isLoading && messages.length === 0) {
        return (
            <Stack alignItems="center" justifyContent="center" sx={{ height: '100vh' }}>
                <CircularProgress size={50} />
            </Stack>
        );
    }

    return (
        <>
            <Stack
                direction="row"
                ref={containerRef}
                sx={{
                    height: '100vh',
                    backgroundColor: 'background.default',
                    color: 'text.primary',
                    transition: 'background-color 300ms ease, color 300ms ease',
                    overflow: 'hidden',
                    userSelect: isDividerDragging.current ? 'none' : 'auto',
                }}
            >
                {/* Chat panel */}
                <Stack
                    sx={{
                        width: hasPanels ? `${chatWidthPct}%` : undefined,
                        flex: hasPanels ? undefined : 1,
                        minWidth: 0,
                        flexShrink: 0,
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                    }}
                >
                    {/* Chat header */}
                    <Stack
                        direction="row"
                        spacing={0.5}
                        useFlexGap
                        alignItems="center"
                        justifyContent="flex-end"
                        sx={{ px: 1, pt: 1, flexShrink: 0 }}
                    >
                        <Tooltip title="Share conversation" placement="bottom">
                            <IconButton size="small" onClick={() => void handleShare()}>
                                <Share2 size={18} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Conversations" placement="bottom">
                            <IconButton size="small" onClick={() => setModalOpen(true)}>
                                <History size={18} />
                            </IconButton>
                        </Tooltip>
                    </Stack>

                    {/* Messages scroll area */}
                    <Box sx={{ flexGrow: 1, overflow: 'hidden', p: '2rem', pt: '1rem', boxSizing: 'border-box' }}>
                        <Box sx={{ ...sleekScrollbarSx, overflow: 'auto', height: '100%' }}>
                            {messages.length === 0 && (
                                <Stack
                                    spacing={2}
                                    useFlexGap
                                    alignItems="center"
                                    justifyContent="center"
                                    sx={{ height: '100%', textAlign: 'center' }}
                                >
                                    <Box component={Skai} sx={{ width: '8rem', height: '8rem' }} />
                                    <Typography variant="h5" gutterBottom>
                                        Explore <em>skai</em>
                                    </Typography>
                                </Stack>
                            )}
                            {messages.length > 0 && (
                                <ChatContent loadingNextMessage={loadingNextMessage} messages={messages} />
                            )}
                            <div ref={bottomRef} />
                        </Box>
                    </Box>

                    {/* Input */}
                    <Stack sx={{ px: '2rem', mb: 4, position: 'relative' }}>
                        <TaskStatusBar tasks={taskStatuses} onDismiss={dismissTaskStatus} onCancel={cancelTask} />
                        {activeForm && (
                            <Box sx={{ position: 'absolute', bottom: '100%', left: '2rem', right: '2rem', zIndex: 2 }}>
                                <FormPrompt
                                    key={activeForm.id}
                                    form={activeForm.content as IForm}
                                    onSubmit={handleFormSubmit}
                                />
                            </Box>
                        )}
                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth
                                disabled={!!activeForm}
                                value={userMessage}
                                onChange={(e) => setUserMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                                size="medium"
                                placeholder={
                                    activeForm ? 'Answer the form above to continue...' : 'Type your message here...'
                                }
                                multiline
                                maxRows={4}
                                slotProps={{
                                    input: {
                                        sx: {
                                            borderRadius: '24px',
                                            padding: '8px 2rem',
                                            '& textarea': sleekScrollbarSx,
                                        },
                                        endAdornment: (
                                            <>
                                                <Tooltip title="Send message" placement="top">
                                                    <IconButton color="inherit" type="submit">
                                                        <Send />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="New chat" placement="top">
                                                    <IconButton color="inherit" onClick={() => void handleNewChat()}>
                                                        <CirclePlus />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        ),
                                    },
                                }}
                            />
                        </form>
                    </Stack>
                </Stack>

                {/* Resizable divider — only visible when panels exist */}
                <Box
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize panels"
                    onMouseDown={handleDividerMouseDown}
                    sx={{
                        width: hasPanels ? 6 : 0,
                        flexShrink: 0,
                        cursor: 'col-resize',
                        backgroundColor: 'primary.dark',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease, background-color 0.15s',
                        '&:hover, &:active': { backgroundColor: 'primary.main' },
                    }}
                />

                {/* Panel area */}
                <Box
                    sx={{
                        width: hasPanels ? `${100 - chatWidthPct}%` : '0%',
                        minWidth: 0,
                        flexShrink: 0,
                        overflow: 'hidden',
                        borderLeft: hasPanels ? '1px solid' : 'none',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                        borderColor: 'divider',
                    }}
                >
                    {hasPanels && <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />}
                </Box>
            </Stack>

            <SessionModal
                open={modalOpen}
                onClose={closeModal}
                sessions={sessions}
                sessionsLoading={sessionsLoading}
                currentSessionId={currentSessionId}
                onLoadSession={(id) => void loadSession(id)}
                onDeleteSession={handleSessionDelete}
            />
        </>
    );
}

export default Assistant;
