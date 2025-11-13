import logo from '@/assets/logo.svg';
import { Box, CircularProgress, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { Bot, CirclePlus, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ChatContent from './components/ChatContent';
import { useAssistantContext } from './contexts/AssistantContext';
import { EMessageType } from './contexts/AssistantContext.types';
import { useSnackbar } from 'notistack';

const padding = {
    xs: '0 2rem',
    md: '0 9rem',
    lg: '0 12rem',
    xl: '0 15rem',
};

function Assistant() {
    const { enqueueSnackbar } = useSnackbar();
    const { sendMessage, startNewChat, messages, isLoading } = useAssistantContext();
    const [userMessage, setUserMessage] = useState('');

    const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.KeyboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (userMessage.trim() === '') return;
        sendMessage(EMessageType.TEXT, userMessage);
        setUserMessage('');
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
            enqueueSnackbar('New chat started', {
                variant: 'success',
            });
        } catch (error) {
            console.error(error);
            enqueueSnackbar('There was an error', {
                variant: 'error',
            });
        }
    };

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const loadingNextMessage = messages.length > 0 && messages[messages.length - 1].author !== 'AGENT';

    if (isLoading) {
        return (
            <Box
                padding={padding}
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
                            <img src={logo} alt="Brainlife Logo" style={{ width: '50px', height: '50px' }} />
                            <Bot size={60} />
                        </Box>
                        <Typography variant="h5" gutterBottom>
                            Get started with <b>BRANI</b>
                        </Typography>
                        <CircularProgress size={50} color="primary" />
                    </Box>
                </Box>
            </Box>
        );
    }

    return (
        <Box
            padding={padding}
            sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: 'grey.200' }}
        >
            <Box
                sx={{
                    flexGrow: 1,
                    overflow: 'hidden',
                    padding: '2rem',
                    boxSizing: 'border-box',
                    width: '100%',
                }}
            >
                {/* scroll container */}
                <Box sx={{ overflow: 'auto', height: '100%', width: '100%' }} className="sleek-scrollbar">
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
                                <img src={logo} alt="Brainlife Logo" style={{ width: '50px', height: '50px' }} />
                                <Bot size={60} />
                            </Box>
                            <Typography variant="h5" gutterBottom>
                                Get started with <b>BRANI</b>
                            </Typography>
                        </Box>
                    )}
                    {messages.length > 0 && <ChatContent loadingNextMessage={loadingNextMessage} messages={messages} />}
                    <div ref={bottomRef} />
                </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem', mb: 4 }}>
                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        value={userMessage}
                        color="secondary"
                        onChange={(e) => {
                            setUserMessage(e.target.value);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                        sx={{
                            backgroundColor: 'grey.50',
                            borderRadius: '24px',
                            '& .MuiOutlinedInput-root fieldset': {
                                border: 'none', // prevent border of textfield from appearing on click
                            },
                            mb: '2rem',
                        }}
                        size="medium"
                        placeholder="Type your message here..."
                        className="sleek-scrollbar"
                        multiline
                        maxRows={4}
                        slotProps={{
                            input: {
                                sx: {
                                    borderRadius: '24px',
                                    padding: '8px 2rem',
                                    textarea: {
                                        // sleek-scrollbar for textfield
                                        '&::-webkit-scrollbar': {
                                            width: '6px',
                                            backgroundColor: 'transparent',
                                        },
                                        '&::-webkit-scrollbar-thumb': {
                                            backgroundColor: '#d1d5db',
                                            borderRadius: '3px',
                                        },
                                        '&::-webkit-scrollbar-thumb:hover': {
                                            backgroundColor: '#9ca3af',
                                            cursor: 'pointer',
                                        },
                                        '&::-webkit-scrollbar-thumb:active': {
                                            backgroundColor: '#7f8590',
                                            cursor: 'pointer',
                                        },
                                    },
                                },
                                endAdornment: (
                                    <>
                                        <Tooltip title="Send message" placement="top">
                                            <span>
                                                <IconButton type="submit" disabled={userMessage.trim() === ''}>
                                                    <Send />
                                                </IconButton>
                                            </span>
                                        </Tooltip>
                                        <Tooltip title="New chat" placement="top">
                                            <IconButton onClick={handleNewChat}>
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
    );
}

export default Assistant;
