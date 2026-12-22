import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    Divider,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material';
import { assistantQueries } from '@/domains/assistant/assistantQueries';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { ReadOnlyAssistantProvider } from '@/domains/assistantChat/AssistantContext';
import { IChatSessionSummary } from '@/domains/assistant/Assistant.model';
import ChatContent from '@/domains/assistantChat/ChatContent';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

interface SessionModalProps {
    open: boolean;
    onClose: () => void;
    sessions: IChatSessionSummary[];
    sessionsLoading: boolean;
    currentSessionId?: string;
    onLoadSession: (id: string) => void;
    onDeleteSession: (id: string) => void;
}

function SessionModal({
    open,
    onClose,
    sessions,
    sessionsLoading,
    currentSessionId,
    onLoadSession,
    onDeleteSession,
}: SessionModalProps) {
    const [selectedId, setSelectedId] = useState<string | undefined>();
    const [hoveredId, setHoveredId] = useState<string | undefined>();
    const [pendingDeleteId, setPendingDeleteId] = useState<string | undefined>();
    const { data: preview, isLoading: previewLoading } = useQuery(assistantQueries.session(selectedId));

    // Keep a ref so the cancel click handler can clear without a stale closure
    const pendingDeleteRef = useRef<string | undefined>();
    pendingDeleteRef.current = pendingDeleteId;

    const handleSelect = (id: string) => {
        if (id === selectedId) return;
        setPendingDeleteId(undefined);
        setSelectedId(id);
    };

    const handleLoad = () => {
        if (!selectedId) return;
        onLoadSession(selectedId);
        onClose();
    };

    const performDelete = (id: string) => {
        onDeleteSession(id);
        setPendingDeleteId(undefined);
        if (id === selectedId) setSelectedId(undefined);
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (e.shiftKey) {
            performDelete(id);
        } else {
            setPendingDeleteId(id);
        }
    };

    const isCurrentLoaded = !!selectedId && selectedId === currentSessionId;
    const previewMessages = preview?.history ?? [];
    const visibleMessages = previewMessages.filter((m) => m.type === 'TEXT' || m.type === 'PLOT' || m.type === 'PLAN');

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            slotProps={{ paper: { elevation: 0, sx: { height: '70vh' } } }}
        >
            <DialogContent sx={{ p: 0, display: 'flex', overflow: 'hidden' }}>
                {/* Sessions list */}
                <Stack sx={{ width: 260, flexShrink: 0, overflow: 'hidden' }}>
                    <Typography variant="overline" lineHeight="normal" color="text.secondary" sx={{ p: 2 }}>
                        Conversations
                    </Typography>
                    <Divider />

                    <Box sx={{ ...sleekScrollbarSx, flex: 1, overflowY: 'auto', py: 0.5 }}>
                        {sessionsLoading && (
                            <Stack alignItems="center" sx={{ pt: 3 }}>
                                <CircularProgress size={20} />
                            </Stack>
                        )}
                        {!sessionsLoading && sessions.length === 0 && (
                            <Typography component="div" variant="caption" color="text.secondary" sx={{ px: 2, pt: 2 }}>
                                No conversations yet
                            </Typography>
                        )}
                        <List dense disablePadding>
                            {[...sessions]
                                .sort(
                                    (a, b) =>
                                        new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
                                        new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
                                )
                                .map((session) => (
                                    <ListItemButton
                                        key={session.id}
                                        selected={session.id === selectedId}
                                        onClick={() => handleSelect(session.id)}
                                        onMouseEnter={() => setHoveredId(session.id)}
                                        onMouseLeave={() => {
                                            setHoveredId(undefined);
                                            if (pendingDeleteRef.current === session.id) setPendingDeleteId(undefined);
                                        }}
                                        sx={{ borderRadius: 2, mx: 0.5, mb: 0.25, px: 1.5 }}
                                    >
                                        <ListItemText
                                            sx={{ my: 0 }}
                                            primary={session.name || 'Untitled'}
                                            secondary={formatDate(session.updatedAt ?? session.createdAt) || undefined}
                                            slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
                                        />
                                        {pendingDeleteId === session.id ? (
                                            <Stack
                                                direction="row"
                                                spacing={0.5}
                                                useFlexGap
                                                alignItems="center"
                                                sx={{ flexShrink: 0 }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Typography variant="caption" color="error" noWrap>
                                                    Delete?
                                                </Typography>
                                                <Button
                                                    size="small"
                                                    color="inherit"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setPendingDeleteId(undefined);
                                                    }}
                                                    sx={{ textTransform: 'none' }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    size="small"
                                                    color="error"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        performDelete(session.id);
                                                    }}
                                                    sx={{ textTransform: 'none' }}
                                                >
                                                    Delete
                                                </Button>
                                            </Stack>
                                        ) : (
                                            hoveredId === session.id && (
                                                <Tooltip
                                                    title="Delete (Shift+click to skip confirmation)"
                                                    placement="right"
                                                >
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={(e) => handleDeleteClick(e, session.id)}
                                                    >
                                                        <Trash2 size={14} />
                                                    </IconButton>
                                                </Tooltip>
                                            )
                                        )}
                                    </ListItemButton>
                                ))}
                        </List>
                    </Box>
                </Stack>

                <Divider orientation="vertical" flexItem />

                {/* Preview */}
                <Stack sx={{ flex: 1, minWidth: 0, overflow: 'hidden', bgcolor: 'background.default' }}>
                    {!selectedId && (
                        <Stack alignItems="center" justifyContent="center" sx={{ flex: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                                Select a conversation to preview
                            </Typography>
                        </Stack>
                    )}

                    {selectedId && previewLoading && (
                        <Stack alignItems="center" justifyContent="center" sx={{ flex: 1 }}>
                            <CircularProgress size={24} />
                        </Stack>
                    )}

                    {selectedId && !previewLoading && preview && (
                        <Box sx={{ ...sleekScrollbarSx, flex: 1, overflowY: 'auto' }}>
                            {visibleMessages.length === 0 ? (
                                <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        No messages in this conversation
                                    </Typography>
                                </Stack>
                            ) : (
                                // read-only: these messages belong to the previewed session, not the open chat
                                <ReadOnlyAssistantProvider>
                                    <ChatContent messages={visibleMessages} loadingNextMessage={false} />
                                </ReadOnlyAssistantProvider>
                            )}
                        </Box>
                    )}
                </Stack>
            </DialogContent>

            <Divider />
            <DialogActions sx={{ bgcolor: 'surfaceMuted', px: 2, py: 1.5 }}>
                <Button onClick={onClose} color="inherit">
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleLoad}
                    disabled={!selectedId || isCurrentLoaded}
                    sx={{ textTransform: 'none' }}
                >
                    {isCurrentLoaded ? 'Already open' : 'Open conversation'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default SessionModal;
