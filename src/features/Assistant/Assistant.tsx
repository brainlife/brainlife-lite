import Skai from '@/assets/skai.svg?react';
import { Box, CircularProgress, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import { AppWindow, CirclePlus, History, Send, Share2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ChatContent from '@/domains/assistantChat/ChatContent';
import FormPrompt from '@/domains/assistantChat/FormPrompt';
import AppView from './components/AppView';
import PanelArea from './components/PanelArea';
import SessionModal from './components/SessionModal';
import TaskStatusBar from '@/domains/assistant/TaskStatusBar';
import { useAssistantContext } from '@/domains/assistantChat/AssistantContext';
import { IForm } from '@/domains/assistant/Assistant.model';
import useChatComposer from '@/domains/assistantChat/useChatComposer';
import useResizableSplit from './hooks/useResizableSplit';
import useAppLayout from './hooks/useAppLayout';
import useAssistantActions from './hooks/useAssistantActions';
import useHistoryModal from './hooks/useHistoryModal';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function Assistant() {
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
    const { modalOpen, openModal, closeModal } = useHistoryModal();
    const { appPanel, isNarrow, setNarrowPane, showChat, showPanels } = useAppLayout(panels);
    const {
        containerRef,
        firstPanePct: chatWidthPct,
        isDragging: isDividerDragging,
        handleDividerMouseDown,
    } = useResizableSplit(appPanel ? 30 : 60);
    const { handleShare, handleNewChat, handleSessionDelete } = useAssistantActions({
        startNewChat,
        deleteSession,
        shareSession,
        currentSessionId,
        messageCount: messages.length,
    });

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const hasPanels = panels.length > 0;
    // a narrow screen shows one of chat and app at a time, each taking the whole width
    const isSplit = hasPanels && !isNarrow;
    // beside the chat a plain panel takes the space the chat leaves; an app panel, or a narrow screen, flexes instead
    let panelAreaWidth: string | undefined;
    if (isSplit && !appPanel) panelAreaWidth = `${100 - chatWidthPct}%`;
    else if (!hasPanels) panelAreaWidth = '0%';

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
                        display: showChat ? 'flex' : 'none',
                        width: isSplit ? `${chatWidthPct}%` : undefined,
                        flex: isSplit ? undefined : 1,
                        // beside an app the chat is a column: about 30%, within 360-560px
                        minWidth: isSplit && appPanel ? 360 : 0,
                        maxWidth: isSplit && appPanel ? 560 : undefined,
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
                        {isNarrow && appPanel && (
                            <Tooltip title={`Show ${appPanel.title}`} placement="bottom">
                                <IconButton size="small" onClick={() => setNarrowPane('app')}>
                                    <AppWindow size={18} />
                                </IconButton>
                            </Tooltip>
                        )}
                        <Tooltip title="Share conversation" placement="bottom">
                            <IconButton size="small" onClick={() => void handleShare()}>
                                <Share2 size={18} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Conversations" placement="bottom">
                            <IconButton size="small" onClick={openModal}>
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
                                    htmlInput: { sx: sleekScrollbarSx },
                                    input: {
                                        sx: {
                                            borderRadius: '24px',
                                            padding: '8px 2rem',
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
                        width: isSplit ? 6 : 0,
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
                        display: showPanels ? 'block' : 'none',
                        width: panelAreaWidth,
                        flex: hasPanels && (appPanel || isNarrow) ? 1 : undefined,
                        minWidth: 0,
                        flexShrink: 0,
                        overflow: 'hidden',
                        borderLeft: isSplit ? '1px solid' : 'none',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                        borderColor: 'divider',
                    }}
                >
                    {hasPanels &&
                        (appPanel ? (
                            <AppView
                                panels={panels}
                                onClosePanel={removePanel}
                                focusedPanel={focusedPanel}
                                onShowChat={isNarrow ? () => setNarrowPane('chat') : undefined}
                            />
                        ) : (
                            <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />
                        ))}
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
