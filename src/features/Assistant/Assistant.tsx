import Skai from '@/assets/skai.svg?react';
import { Box, CircularProgress, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { CirclePlus, Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ChatContent from './components/ChatContent';
import PanelArea from './components/PanelArea';
import { useAssistantContext } from './contexts/AssistantContext';
import { EMessageType } from './contexts/AssistantContext.types';
import { useSnackbar } from 'notistack';

function Assistant() {
    const { enqueueSnackbar } = useSnackbar();
    const { sendMessage, startNewChat, messages, panels, removePanel, isLoading } = useAssistantContext();
    const [userMessage, setUserMessage] = useState('');
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        if (isLoading) return;
        const t = setTimeout(() => setIsDark(true), 500);
        return () => clearTimeout(t);
    }, [isLoading]);

    // Resizable split between chat and panel area
    const containerRef = useRef<HTMLDivElement>(null);
    const [chatWidthPct, setChatWidthPct] = useState(50);
    const isDividerDragging = useRef(false);
    const dividerStartX = useRef(0);
    const dividerStartPct = useRef(50);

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

    const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.KeyboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (userMessage.trim() === '') return;
        sendMessage(EMessageType.TEXT, userMessage);
        setUserMessage('');
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
            enqueueSnackbar('New chat started', { variant: 'success' });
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

    const loadingNextMessage = messages.length > 0 && messages[messages.length - 1].author !== 'AGENT';
    const hasPanels = panels.length > 0;

    if (isLoading) {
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
                    width: hasPanels ? `${chatWidthPct}%` : '100%',
                    minWidth: 0,
                    flexShrink: 0,
                    transition: hasPanels ? 'none' : 'width 0.2s ease',
                }}
            >
                {/* Messages scroll area */}
                <Box sx={{ flexGrow: 1, overflow: 'hidden', p: '2rem', boxSizing: 'border-box' }}>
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
                                    {/* <img
                                        src={skai}
                                        alt="SKAI Logo"
                                        style={{ color: 'white', width: '8rem', height: '8rem' }}
                                    /> */}
                                    <Skai style={{ width: '8rem', height: '8rem' }} />
                                </Box>
                                <Typography variant="h5" gutterBottom>
                                    Get started with <b>SKAI</b>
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
                <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem', mb: 4 }}>
                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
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
                            placeholder="Type your message here..."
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
                                            '&::-webkit-scrollbar': { width: '6px', backgroundColor: 'transparent' },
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
            {hasPanels && (
                <Box
                    onMouseDown={handleDividerMouseDown}
                    sx={{
                        width: 6,
                        flexShrink: 0,
                        cursor: 'col-resize',
                        backgroundColor: 'grey.300',
                        position: 'relative',
                        transition: 'background-color 0.15s',
                        '&:hover, &:active': { backgroundColor: 'primary.main' },
                        zIndex: 1,
                    }}
                />
            )}

            {/* Panel area */}
            {hasPanels && (
                <Box
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        backgroundColor: 'grey.100',
                        borderLeft: '1px solid',
                        borderColor: 'grey.300',
                    }}
                >
                    <PanelArea panels={panels} onClosePanel={removePanel} />
                </Box>
            )}
        </Box>
    );
}

export default Assistant;
