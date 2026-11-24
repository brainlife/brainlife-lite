import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Tooltip,
    Typography,
} from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { IChatSession, IChatSessionSummary } from '../contexts/AssistantContext.types';
import useGetChatSession from '../hooks/useGetChatSession';
import ChatContent from './ChatContent';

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
    const [preview, setPreview] = useState<IChatSession | null>(null);
    const [hoveredId, setHoveredId] = useState<string | undefined>();
    const [pendingDeleteId, setPendingDeleteId] = useState<string | undefined>();
    const { mutateAsync: getSession, isPending: previewLoading } = useGetChatSession();

    // Keep a ref so the cancel click handler can clear without a stale closure
    const pendingDeleteRef = useRef<string | undefined>();
    pendingDeleteRef.current = pendingDeleteId;

    const handleSelect = async (id: string) => {
        if (id === selectedId) return;
        setPendingDeleteId(undefined);
        setSelectedId(id);
        setPreview(null);
        const session = await getSession(id);
        if (session) setPreview(session);
    };

    const handleLoad = () => {
        if (!selectedId) return;
        onLoadSession(selectedId);
        onClose();
    };

    const performDelete = (id: string) => {
        onDeleteSession(id);
        setPendingDeleteId(undefined);
        if (id === selectedId) {
            setSelectedId(undefined);
            setPreview(null);
        }
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (e.shiftKey) {
            performDelete(id);
        } else {
            setPendingDeleteId(id);
        }
    };

    const isCurrentLoaded = selectedId === currentSessionId;
    const previewMessages = preview?.history ?? [];
    const visibleMessages = previewMessages.filter((m) => m.type === 'TEXT' || m.type === 'PLOT' || m.type === 'PLAN');

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    backgroundColor: '#0d1117',
                    color: '#e2e8f0',
                    backgroundImage: 'none',
                    height: '70vh',
                    border: '1px solid rgba(255,255,255,0.08)',
                },
            }}
        >
            <DialogContent sx={{ p: 0, display: 'flex', overflow: 'hidden' }}>
                {/* Sessions list */}
                <Box
                    sx={{
                        width: 260,
                        flexShrink: 0,
                        borderRight: '1px solid rgba(255,255,255,0.07)',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                    }}
                >
                    <Box sx={{ px: 2, py: 2, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'rgba(255,255,255,0.35)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                fontSize: 'caption.fontSize',
                                fontWeight: 600,
                            }}
                        >
                            Conversations
                        </Typography>
                    </Box>

                    <Box sx={{ flex: 1, overflowY: 'auto', py: 0.5 }} className="sleek-scrollbar">
                        {sessionsLoading && (
                            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
                                <CircularProgress size={20} sx={{ color: 'rgba(255,255,255,0.3)' }} />
                            </Box>
                        )}
                        {!sessionsLoading && sessions.length === 0 && (
                            <Box sx={{ px: 2, pt: 2 }}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.25)' }}>
                                    No conversations yet
                                </Typography>
                            </Box>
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
                                        sx={{
                                            borderRadius: '8px',
                                            mx: 0.5,
                                            mb: 0.25,
                                            py: 0.75,
                                            px: 1.5,
                                            '&.Mui-selected': {
                                                backgroundColor: 'rgba(99,102,241,0.18)',
                                                '&:hover': { backgroundColor: 'rgba(99,102,241,0.25)' },
                                            },
                                            '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        color:
                                                            session.id === selectedId
                                                                ? 'rgba(255,255,255,0.95)'
                                                                : 'rgba(255,255,255,0.7)',
                                                        fontWeight: session.id === selectedId ? 500 : 400,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        fontSize: 'body2.fontSize',
                                                    }}
                                                >
                                                    {session.name || 'Untitled'}
                                                </Typography>
                                            }
                                            secondary={
                                                session.updatedAt || session.createdAt ? (
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            color: 'rgba(255,255,255,0.3)',
                                                            fontSize: 'caption.fontSize',
                                                        }}
                                                    >
                                                        {formatDate(session.updatedAt ?? session.createdAt)}
                                                    </Typography>
                                                ) : null
                                            }
                                            sx={{ my: 0, overflow: 'hidden' }}
                                        />
                                        {pendingDeleteId === session.id ? (
                                            <Box
                                                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        color: 'rgba(239,68,68,0.8)',
                                                        fontSize: 'caption.fontSize',
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    Delete?
                                                </Typography>
                                                <Button
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setPendingDeleteId(undefined);
                                                    }}
                                                    sx={{
                                                        minWidth: 0,
                                                        px: 0.75,
                                                        py: 0.25,
                                                        fontSize: 'caption.fontSize',
                                                        color: 'rgba(255,255,255,0.4)',
                                                        textTransform: 'none',
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        performDelete(session.id);
                                                    }}
                                                    sx={{
                                                        minWidth: 0,
                                                        px: 0.75,
                                                        py: 0.25,
                                                        fontSize: 'caption.fontSize',
                                                        color: 'rgba(239,68,68,0.85)',
                                                        textTransform: 'none',
                                                        '&:hover': { backgroundColor: 'rgba(239,68,68,0.12)' },
                                                    }}
                                                >
                                                    Delete
                                                </Button>
                                            </Box>
                                        ) : (
                                            hoveredId === session.id && (
                                                <Tooltip
                                                    title="Delete (Shift+click to skip confirmation)"
                                                    placement="right"
                                                >
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => handleDeleteClick(e, session.id)}
                                                        sx={{
                                                            color: 'rgba(255,255,255,0.35)',
                                                            p: 0.5,
                                                            flexShrink: 0,
                                                            '&:hover': {
                                                                color: 'rgba(239,68,68,0.85)',
                                                                backgroundColor: 'rgba(239,68,68,0.1)',
                                                            },
                                                        }}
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
                </Box>

                {/* Preview */}
                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        '--mui-palette-background-paper': '#1a2030',
                        '--mui-palette-grey-100': '#222a3a',
                        '--mui-palette-grey-200': '#2d3748',
                        '--mui-palette-grey-300': '#3a4660',
                        '--mui-palette-grey-900': '#e2e8f0',
                        '--mui-palette-text-primary': '#e2e8f0',
                        '--mui-palette-text-secondary': '#a0aec0',
                        '--mui-palette-action-hover': 'rgba(255, 255, 255, 0.06)',
                        backgroundColor: '#11161f',
                        color: '#e2e8f0',
                    }}
                >
                    {!selectedId && (
                        <Box
                            sx={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.25)' }}>
                                Select a conversation to preview
                            </Typography>
                        </Box>
                    )}

                    {selectedId && previewLoading && (
                        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <CircularProgress size={24} sx={{ color: 'rgba(255,255,255,0.4)' }} />
                        </Box>
                    )}

                    {selectedId && !previewLoading && preview && (
                        <Box sx={{ flex: 1, overflowY: 'auto' }} className="sleek-scrollbar">
                            {visibleMessages.length === 0 ? (
                                <Box
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.25)' }}>
                                        No messages in this conversation
                                    </Typography>
                                </Box>
                            ) : (
                                <ChatContent messages={visibleMessages} loadingNextMessage={false} />
                            )}
                        </Box>
                    )}
                </Box>
            </DialogContent>

            <DialogActions
                sx={{ borderTop: '1px solid rgba(255,255,255,0.07)', backgroundColor: '#0d1117', px: 2, py: 1.5 }}
            >
                <Button onClick={onClose} sx={{ color: 'rgba(255,255,255,0.5)' }}>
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
