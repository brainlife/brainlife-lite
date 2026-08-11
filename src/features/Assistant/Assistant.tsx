import Skai from '@/assets/skai.svg?react';
import { Box, CircularProgress, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { CirclePlus, Download, History, Send, Share2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ChatContent from './components/ChatContent';
import FormPrompt from './components/FormPrompt';
import PanelArea from './components/PanelArea';
import SessionModal from './components/SessionModal';
import TaskStatusBar from './components/TaskStatusBar';
import { useAssistantContext } from './contexts/AssistantContext';
import { EMessageType, IForm, IFormResponse } from './contexts/AssistantContext.types';
import { useSnackbar } from 'notistack';

// inputRef: lets the replay page type into the real input box (see ReplayConversation)
function Assistant({ inputRef }: { inputRef?: React.MutableRefObject<((text: string) => void) | null> }) {
    const { enqueueSnackbar } = useSnackbar();
    const {
        sendMessage,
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
        updateMessage,
        focusedPanel,
        sessions,
        sessionsLoading,
        currentSessionId,
        shareSession,
    } = useAssistantContext();
    const [userMessage, setUserMessage] = useState('');
    const [isDark, setIsDark] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        if (inputRef) inputRef.current = setUserMessage;
    }, [inputRef]);

    useEffect(() => {
        if (isLoading) return;
        const t = setTimeout(() => setIsDark(true), 100);
        return () => clearTimeout(t);
    }, [isLoading]);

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

    // A trailing unanswered agent FORM suspends the turn: render it above the
    // input and block the text channel until it is submitted (§5.5).
    const lastMessage = messages[messages.length - 1];
    const activeForm =
        lastMessage && lastMessage.type === EMessageType.FORM && !(lastMessage.content as IForm)?.response
            ? lastMessage
            : null;

    const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.KeyboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (activeForm) return;
        if (userMessage.trim() === '') return;
        sendMessage(EMessageType.TEXT, userMessage);
        setUserMessage('');
    };

    const handleFormSubmit = (responses: IFormResponse[]) => {
        if (!activeForm) return;
        const form = activeForm.content as IForm;
        const reference = form.id ?? activeForm.id;
        if (form.clientTool) {
            const token = responses.find((r) => r.id === 'token')?.value;
            sendMessage(EMessageType.TOOL_CALL, {
                tool: form.clientTool.tool,
                arguments: { token: String(token ?? '') },
                tool_call_id: form.clientTool.tool_call_id,
            });
        } else {
            sendMessage(EMessageType.FORM_RESPONSE, { reference, responses });
        }
        // fold the response in locally (as the server does on GET /sessions/{id})
        // so the prompt closes and the answered summary shows in the chat
        updateMessage(activeForm.id, { content: { ...form, response: { content: { reference, responses } } } });
    };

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

    const handleDownloadSession = () => {
        if (messages.length === 0) {
            enqueueSnackbar('Start a conversation to download it', { variant: 'info' });
            return;
        }
        // panels included: real sessions record panel calls inside reasoning steps in a
        // lossy form, so the live panel state is the reliable source for replay
        const json = JSON.stringify({ id: currentSessionId, history: messages, panels }, null, 4);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        a.download = `skai-session-${currentSessionId ?? 'session'}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // a just-answered form is also a "waiting on the agent" state
    const loadingNextMessage =
        messages.length > 0 &&
        (lastMessage.author !== 'AGENT' ||
            (lastMessage.type === EMessageType.FORM && !!(lastMessage.content as IForm)?.response));

    const hasPanels = panels.length > 0;

    if (isLoading && messages.length === 0) {
        return (
            <Box
                sx={{
                    height: '100vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    <CircularProgress size={50} color="primary" />
                </Box>
            </Box>
        );
    }

    return (
        <>
            <Box
                ref={containerRef}
                sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    height: '100vh',
                    backgroundColor: isDark ? '#11161f' : 'grey.200',
                    color: isDark ? 'common.white' : 'text.primary',
                    transition: 'background-color 300ms ease, color 300ms ease',
                    overflow: 'hidden',
                    userSelect: isDividerDragging.current ? 'none' : 'auto',
                }}
            >
                {/* Chat panel */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: hasPanels ? `${chatWidthPct}%` : undefined,
                        flex: hasPanels ? undefined : 1,
                        minWidth: 0,
                        flexShrink: 0,
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                    }}
                >
                    {/* Chat header */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            px: 1,
                            pt: 1,
                            gap: 0.5,
                            flexShrink: 0,
                        }}
                    >
                        <Tooltip title="Share conversation" placement="bottom">
                            <IconButton
                                size="small"
                                onClick={handleShare}
                                sx={{
                                    color: isDark ? 'rgba(255,255,255,0.5)' : 'text.secondary',
                                    '&:hover': { color: isDark ? 'rgba(255,255,255,0.9)' : 'text.primary' },
                                }}
                            >
                                <Share2 size={18} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Download session as JSON" placement="bottom">
                            <IconButton
                                size="small"
                                onClick={handleDownloadSession}
                                sx={{
                                    color: isDark ? 'rgba(255,255,255,0.5)' : 'text.secondary',
                                    '&:hover': { color: isDark ? 'rgba(255,255,255,0.9)' : 'text.primary' },
                                }}
                            >
                                <Download size={18} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Conversations" placement="bottom">
                            <IconButton
                                size="small"
                                onClick={() => setModalOpen(true)}
                                sx={{
                                    color: isDark ? 'rgba(255,255,255,0.5)' : 'text.secondary',
                                    '&:hover': { color: isDark ? 'rgba(255,255,255,0.9)' : 'text.primary' },
                                }}
                            >
                                <History size={18} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Messages scroll area */}
                    <Box sx={{ flexGrow: 1, overflow: 'hidden', p: '2rem', pt: '1rem', boxSizing: 'border-box' }}>
                        <Box sx={{ overflow: 'auto', height: '100%' }} className="sleek-scrollbar">
                            {messages.length === 0 && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        width: '100%',
                                        height: '100%',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: 2,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Skai style={{ width: '8rem', height: '8rem' }} />
                                    </Box>
                                    <Typography variant="h5" gutterBottom>
                                        Explore <em>skai</em>
                                    </Typography>
                                </Box>
                            )}
                            {messages.length > 0 && (
                                <ChatContent loadingNextMessage={loadingNextMessage} messages={messages} />
                            )}
                            <div ref={bottomRef} />
                        </Box>
                    </Box>

                    {/* Input */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem', mb: 4, position: 'relative' }}>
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
                                sx={{
                                    backgroundColor: 'transparent',
                                    color: isDark ? 'common.white' : 'text.primary',
                                    borderRadius: '24px',
                                    transition: 'color 300ms ease',
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'transparent',
                                        transition: 'color 300ms ease',
                                    },
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderColor: isDark ? 'primary.main' : 'grey.400',
                                        borderWidth: '1px',
                                        transition: 'border-color 300ms ease',
                                    },
                                    '& .MuiOutlinedInput-root:hover fieldset': {
                                        borderColor: isDark ? 'primary.light' : 'grey.500',
                                    },
                                    '& textarea': {
                                        transition: 'color 300ms ease',
                                    },
                                }}
                                size="medium"
                                placeholder={
                                    activeForm ? 'Answer the form above to continue...' : 'Type your message here...'
                                }
                                className="sleek-scrollbar"
                                multiline
                                maxRows={4}
                                slotProps={{
                                    input: {
                                        sx: {
                                            color: 'common.white',
                                            borderRadius: '24px',
                                            padding: '8px 2rem',
                                            textarea: {
                                                '&::-webkit-scrollbar': {
                                                    width: '6px',
                                                    backgroundColor: 'transparent',
                                                },
                                                '&::-webkit-scrollbar-thumb': {
                                                    backgroundColor: isDark ? 'grey.700' : 'grey.300',
                                                    borderRadius: '3px',
                                                    transition: 'background-color 300ms ease',
                                                },
                                                '&::-webkit-scrollbar-thumb:hover': {
                                                    backgroundColor: isDark ? 'grey.600' : 'grey.400',
                                                    cursor: 'pointer',
                                                },
                                                '&::-webkit-scrollbar-thumb:active': {
                                                    backgroundColor: isDark ? 'grey.500' : 'grey.500',
                                                    cursor: 'pointer',
                                                },
                                            },
                                        },
                                        endAdornment: (
                                            <>
                                                <Tooltip title="Send message" placement="top">
                                                    <IconButton
                                                        sx={{
                                                            color: isDark ? 'common.white' : 'text.primary',
                                                            transition: 'color 300ms ease, background-color 300ms ease',
                                                        }}
                                                        type="submit"
                                                    >
                                                        <Send />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="New chat" placement="top">
                                                    <IconButton
                                                        sx={{
                                                            color: isDark ? 'common.white' : 'text.primary',
                                                            transition: 'color 300ms ease, background-color 300ms ease',
                                                        }}
                                                        onClick={handleNewChat}
                                                    >
                                                        <CirclePlus />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        ),
                                    },
                                }}
                            />
                        </form>
                    </Box>
                </Box>

                {/* Resizable divider — only visible when panels exist */}
                <Box
                    onMouseDown={handleDividerMouseDown}
                    sx={{
                        width: hasPanels ? 6 : 0,
                        flexShrink: 0,
                        cursor: 'col-resize',
                        backgroundColor: 'primary.dark',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease, background-color 0.15s',
                        '&:hover, &:active': { backgroundColor: 'primary.main' },
                        zIndex: 1,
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
                    {hasPanels && <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />}
                </Box>
            </Box>

            <SessionModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                sessions={sessions}
                sessionsLoading={sessionsLoading}
                currentSessionId={currentSessionId}
                onLoadSession={loadSession}
                onDeleteSession={deleteSession}
            />
        </>
    );
}

export default Assistant;
