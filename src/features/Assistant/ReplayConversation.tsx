import axiosInstance from '@/axios.config';
import { Box, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Assistant from './Assistant';
import { ReadOnlyAssistantProvider } from './contexts/AssistantContext';
import { IMessage, IPanel, ITaskStatus } from './contexts/AssistantContext.types';
import { replaySession } from './demo';
import demoSessionJson from './demo/default.json';
import { aggregateReasoningHistory } from './hooks/useAssistant';
import useDeleteChat from './hooks/useDeleteChat';
import useListChatSessions, { SESSIONS_QUERY_KEY } from './hooks/useListChatSessions';
import { normalizeSession } from './normalize';

type TReplaySession = { history: IMessage[]; panels?: IPanel[] };

// downloaded skai-session-*.json files anywhere under src/ are addressable by id
const localSessions = import.meta.glob('/src/**/skai-session-*.json');

// Backend-free animated replay of a recorded session over the full Assistant UI.
// Mounted at /skai/replay/:replayId? (no auth) — tests/Skai/Replay.spec.ts records
// it as video. The id resolves, in order:
//   (none)        → the bundled demoSession.json
//   <id>          → a src/**/skai-session-<id>.json file, if present
//   <session id>  → GET /sessions/<id> from the assistant API (needs a jwt)
function ReplayConversation() {
    const { replayId } = useParams<{ replayId: string }>();
    const [searchParams] = useSearchParams();
    // ?speed=2 → agent responds twice as fast; user typing stays at natural speed
    const agentSpeed = Number(searchParams.get('speed')) || 1;
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [panels, setPanels] = useState<IPanel[]>([]);
    const [taskStatuses, setTaskStatuses] = useState<ITaskStatus[]>([]);
    const started = useRef(false);
    // filled by Assistant with its input setter, so user messages type into the real box
    const typeRef = useRef<((text: string) => void) | null>(null);

    // the Conversations modal works as on the live page; "load" replays the session.
    // Both need a jwt — without one the list is just empty.
    const { data: sessions = [], isLoading: sessionsLoading } = useListChatSessions();
    const { mutateAsync: deleteChatSession } = useDeleteChat();
    const loadSession = useCallback(async (id: string) => navigate(`/skai/replay/${id}`), [navigate]);
    const deleteSession = useCallback(
        async (id: string) => {
            await deleteChatSession(id);
            queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
        },
        [deleteChatSession, queryClient]
    );

    const {
        data: session,
        isError,
        error,
    } = useQuery({
        queryKey: ['replay-session', replayId],
        queryFn: async (): Promise<TReplaySession> => {
            if (!replayId) return demoSessionJson as unknown as TReplaySession;
            const localKey = Object.keys(localSessions).find((k) => k.endsWith(`/skai-session-${replayId}.json`));
            if (localKey) {
                const mod: any = await localSessions[localKey]();
                return (mod.default ?? mod) as TReplaySession;
            }
            const res = await axiosInstance.get(`${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${replayId}`);
            return normalizeSession(res.data?.session ?? res.data);
        },
        retry: false,
    });

    const api = useMemo(
        () => ({
            injectMessage: (m: IMessage) => setMessages((prev) => [...prev, m]),
            updateMessage: (id: string, patch: Partial<IMessage>) =>
                setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m))),
            addPanel: (panel: IPanel) => setPanels((prev) => [...prev.filter((p) => p.id !== panel.id), panel]),
            removePanel: (id: string) => setPanels((prev) => prev.filter((p) => p.id !== id)),
            setUserMessage: (text: string) => typeRef.current?.(text),
            setTaskStatus: (status: ITaskStatus) =>
                setTaskStatuses((prev) => {
                    const i = prev.findIndex((t) => t.job_id === status.job_id);
                    return i >= 0 ? prev.map((t, j) => (j === i ? status : t)) : [...prev, status];
                }),
        }),
        []
    );

    useEffect(() => {
        if (!session || started.current) return;
        started.current = true;
        // switching sessions via the Conversations modal: drop the previous replay's state
        setMessages([]);
        setPanels([]);
        setTaskStatuses([]);
        const abort = new AbortController();
        // aggregation is a no-op on already-aggregated local files, and folds raw
        // backend REASONING_STEP/PROVENANCE messages into their display form
        replaySession(aggregateReasoningHistory(session.history ?? []), api, {
            signal: abort.signal,
            panels: session.panels,
            agentSpeed,
        });
        return () => {
            // StrictMode double-mount: abort this run and let the remount start over
            abort.abort();
            started.current = false;
        };
    }, [session, api, agentSpeed]);

    const overrides = useMemo(
        () => ({
            messages,
            panels,
            taskStatuses,
            dismissTaskStatus: (jobId: string) => setTaskStatuses((prev) => prev.filter((t) => t.job_id !== jobId)),
            ...api,
            sessions,
            sessionsLoading,
            currentSessionId: replayId,
            loadSession,
            deleteSession,
        }),
        [messages, panels, taskStatuses, api, sessions, sessionsLoading, replayId, loadSession, deleteSession]
    );

    if (isError) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
                <Typography variant="body2">
                    Could not load session “{replayId}”: {String(error)}
                </Typography>
            </Box>
        );
    }

    return (
        <ReadOnlyAssistantProvider overrides={overrides}>
            <Assistant inputRef={typeRef} />
        </ReadOnlyAssistantProvider>
    );
}

export default ReplayConversation;
