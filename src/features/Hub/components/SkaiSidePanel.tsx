import { SkaiIcon } from '@/ui/SkaiIcon';
import ChatContent from '@/domains/assistantChat/ChatContent';
import FormPrompt from '@/domains/assistantChat/FormPrompt';
import TaskStatusBar from '@/domains/assistant/TaskStatusBar';
import { useAssistantContext } from '@/domains/assistantChat/AssistantContext';
import { IForm } from '@/domains/assistant/Assistant.model';
import useChatComposer from '@/domains/assistantChat/useChatComposer';
import { Alert, Box, IconButton, Link, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { ChevronRight, Maximize2, Plus, Send } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useRef } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

export const SKAI_PANEL_WIDTH = 440;

/** The SKAI conversation beside the dashboard: messages, running tasks, an open form and the follow-up input. */
function SkaiSidePanel({ onClose }: { onClose: () => void }) {
    const { enqueueSnackbar } = useSnackbar();
    const { messages, panels, sessions, currentSessionId, startNewChat, taskStatuses, dismissTaskStatus, cancelTask } =
        useAssistantContext();
    const location = useLocation();
    const navigate = useNavigate();
    const { userMessage, setUserMessage, activeForm, loadingNextMessage, handleSubmit, handleFormSubmit } =
        useChatComposer({ location, navigate });
    const title = sessions.find((session) => session.id === currentSessionId)?.name || 'New conversation';
    const fullScreen = currentSessionId ? `/skai/${currentSessionId}` : '/skai';

    const handleNewChat = () => {
        startNewChat().catch((error: unknown) => {
            console.error(error);
            enqueueSnackbar('There was an error', { variant: 'error' });
        });
    };

    // keep the newest message in view without scrolling the dashboard behind the panel
    const scrollRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    return (
        <Stack
            component="aside"
            aria-label="SKAI conversation"
            sx={{ height: '100%', bgcolor: 'background.paper', borderLeft: 1, borderColor: 'divider' }}
        >
            <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ px: 1.5, py: 1, borderBottom: 1, borderColor: 'divider' }}
            >
                <Box sx={{ display: 'flex', color: 'primary.main' }}>
                    <SkaiIcon size={20} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2">SKAI</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                        {title}
                    </Typography>
                </Box>
                <Tooltip title="New chat">
                    <IconButton size="small" aria-label="New chat" onClick={handleNewChat}>
                        <Plus size={16} />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Open full screen">
                    <IconButton size="small" aria-label="Open full screen" component={RouterLink} to={fullScreen}>
                        <Maximize2 size={16} />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Close panel">
                    <IconButton size="small" aria-label="Close panel" onClick={onClose}>
                        <ChevronRight size={16} />
                    </IconButton>
                </Tooltip>
            </Stack>

            <Box ref={scrollRef} sx={{ ...sleekScrollbarSx, flex: 1, overflowY: 'auto', p: 2 }}>
                {messages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Ask about your projects, data or runs.
                    </Typography>
                ) : (
                    <ChatContent loadingNextMessage={loadingNextMessage} messages={messages} />
                )}
                {panels.length > 0 && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                        SKAI opened {panels.length} {panels.length === 1 ? 'view' : 'views'}.{' '}
                        <Link component={RouterLink} to={fullScreen}>
                            Open full screen
                        </Link>{' '}
                        to see {panels.length === 1 ? 'it' : 'them'}.
                    </Alert>
                )}
            </Box>

            <Stack spacing={1} sx={{ p: 1.5, borderTop: 1, borderColor: 'divider' }}>
                <TaskStatusBar tasks={taskStatuses} onDismiss={dismissTaskStatus} onCancel={cancelTask} />
                {activeForm && (
                    <FormPrompt key={activeForm.id} form={activeForm.content as IForm} onSubmit={handleFormSubmit} />
                )}
                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        multiline
                        maxRows={4}
                        size="small"
                        disabled={!!activeForm}
                        value={userMessage}
                        onChange={(event) => setUserMessage(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey) {
                                event.preventDefault();
                                handleSubmit(event);
                            }
                        }}
                        placeholder={activeForm ? 'Answer the form above to continue...' : 'Ask a follow-up…'}
                        slotProps={{
                            htmlInput: { 'aria-label': 'Message SKAI' },
                            input: {
                                endAdornment: (
                                    <IconButton type="submit" size="small" color="primary" aria-label="Send">
                                        <Send size={16} />
                                    </IconButton>
                                ),
                            },
                        }}
                    />
                </form>
            </Stack>
        </Stack>
    );
}

export default SkaiSidePanel;
