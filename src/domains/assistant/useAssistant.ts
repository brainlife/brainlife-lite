import { assistantQueries } from '@/domains/assistant/assistantQueries';
import useWebSocket, { IWebSocketController } from '@/domains/instance/useWebSocket';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMessageType, IClientTool, IMessage, IPanel, ITaskStatus, IToolCall } from './Assistant.model';
import { normalizeMessage } from './normalize';
import { CLIENT_TOOLS, DANDI_TOKEN_TOOL, DANDI_TOKEN_TOOLS } from './useAssistant.consts';
import {
    aggregateReasoningHistory,
    appendAgentMessage,
    applyMessageDefer,
    applyPanelTool,
    applyReasoningStep,
    attachProvenance,
    buildDandiTokenForm,
    buildPanelToolAck,
    completeTrailingReasoning,
    isPanelTool,
    PLATFORM_TOOLS,
    replayPanels,
    upsertTaskStatus,
} from './useAssistant.helpers';
import useCancelChatJob from './useCancelChatJob';
import useGetOrCreateChatSession from './useGetOrCreateChatSession';
import useFetchTicket from './useFetchTicket';
import useDeleteChat from './useDeleteChat';
import useGetChatSession from './useGetChatSession';
import useSendChatFeedback from './useSendChatFeedback';
import useShareChatSession from './useShareChatSession';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { v4 as uuidv4 } from 'uuid';

export interface AssistantAuth {
    jwt: string | undefined;
    payload: { id: string | undefined; sub: number | string | undefined };
}

/** The session id in the /skai/<id> URL, and the router's navigate, which takes a path and replaces the URL. */
export interface AssistantUrl {
    sessionId: string | undefined;
    navigate: (path: string, options: { replace: boolean }) => void | Promise<void>;
}

/**
 * `auth` is the signed-in user's token and ids, passed in by the feature that mounts the chat. `url` keeps the open
 * session in the /skai/<id> URL; leave it out where the chat is embedded in another page.
 */
function useAssistant({ auth, url }: { auth: AssistantAuth; url?: AssistantUrl }) {
    const [sessionId, setSessionId] = useState<string | undefined>();
    const urlSessionId = url?.sessionId;
    const navigate = url?.navigate;
    const [ticket, setTicket] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [panels, setPanels] = useState<IPanel[]>([]);
    const [taskStatuses, setTaskStatuses] = useState<ITaskStatus[]>([]);

    const [pendingToolCalls, setPendingToolCalls] = useState<(IMessage | IToolCall)[]>([]);
    const [focusedPanel, setFocusedPanel] = useState<{ id: string; nonce: number } | null>(null);

    const queryClient = useQueryClient();

    const {
        mutateAsync: getOrCreateSession,
        isPending: getOrCreateSessionIsPending,
        reset: resetGetOrCreateSession,
    } = useGetOrCreateChatSession();
    const { mutateAsync: fetchTicket, isPending: fetchTicketIsPending } = useFetchTicket();
    const { mutateAsync: deleteChatSession, isPending: deleteChatSessionIsPending } = useDeleteChat();
    const { mutateAsync: getChatSession, isPending: getChatSessionIsPending } = useGetChatSession();
    const { mutateAsync: shareChatSession } = useShareChatSession();
    const { mutateAsync: cancelChatJob } = useCancelChatJob();
    const { mutateAsync: sendChatFeedback } = useSendChatFeedback();
    const {
        data: sessions = [],
        isLoading: sessionsLoading,
        refetch: refetchSessions,
    } = useQuery(assistantQueries.sessions());

    useEffect(() => {
        // nasty bug – if I don't do this, then getOrCreateSessionIsPending will be stuck on true even though it completes
        // due to React StrictMode. Not sure why...
        resetGetOrCreateSession();
    }, [resetGetOrCreateSession]);

    const pendingMessages = useRef<IMessage[]>([]);

    const openSession = useCallback(async () => {
        try {
            const session = await getOrCreateSession();
            if (!session) return;
            const ticket = await fetchTicket();
            if (!ticket) return;

            setTicket(ticket);
            setSessionId(session.id);
            // intentionally not setting messages here — callers manage their own message state
        } catch (error) {
            console.error(error);
        }
    }, [getOrCreateSession, fetchTicket]);

    const startNewChat = useCallback(async () => {
        pendingMessages.current = [];
        setMessages([]);
        setPanels([]);
        setTaskStatuses([]);
        setFocusedPanel(null);
        setSessionId(undefined);
        setTicket(undefined);
        void navigate?.('/skai', { replace: true });
        // session is created lazily when the user sends the first message
        await refetchSessions();
    }, [navigate, refetchSessions]);

    const loadSession = useCallback(
        async (id: string) => {
            if (id === sessionId) return;

            pendingMessages.current = [];
            setMessages([]);
            setPanels([]);
            setTaskStatuses([]);
            setFocusedPanel(null);
            setSessionId(undefined);
            setTicket(undefined);

            try {
                const session = await getChatSession(id);
                if (!session) return;
                const newTicket = await fetchTicket();
                if (!newTicket) return;

                setTicket(newTicket);
                setSessionId(session.id);
                setMessages(aggregateReasoningHistory(session.history));
                setPanels(replayPanels(session.history));
                setTaskStatuses(session.pending_jobs ?? []);
            } catch (error) {
                console.error(error);
            }
        },
        [sessionId, getChatSession, fetchTicket]
    );

    // URL → session: load the session named in the URL (initial visit, back/forward)
    const sessionIdRef = useRef(sessionId);
    sessionIdRef.current = sessionId;
    const loadSessionRef = useRef(loadSession);
    loadSessionRef.current = loadSession;
    useEffect(() => {
        // re-fire mid-load and reload the previous session
        if (urlSessionId && urlSessionId !== sessionIdRef.current) {
            void loadSessionRef.current(urlSessionId);
        }
    }, [urlSessionId]);

    // session → URL: reflect created/loaded sessions as /skai/<session id>
    useEffect(() => {
        if (navigate && sessionId && sessionId !== urlSessionId) {
            void navigate(`/skai/${sessionId}`, { replace: true });
        }
    }, [sessionId, urlSessionId, navigate]);

    const shareSession = useCallback(async () => {
        if (!sessionId) return null;
        return await shareChatSession(sessionId);
    }, [sessionId, shareChatSession]);

    const deleteSession = useCallback(
        async (id: string) => {
            await deleteChatSession(id);
            queryClient.invalidateQueries({ queryKey: assistantQueries.sessions().queryKey });
            if (id === sessionId) {
                await startNewChat();
            }
        },
        [deleteChatSession, queryClient, sessionId, startNewChat]
    );

    const handleOnOpen = useCallback(
        (e: Event, ws: IWebSocketController) => {
            console.log('ONOPEN', e);
            if (!auth.payload.id || !sessionId) return;

            const subscribeMessage: IMessage = {
                type: EMessageType.SUBSCRIBE,
                id: uuidv4(),
                author: auth.payload.id,
                content: auth.jwt,
                sentAt: new Date(),
            };
            ws.sendMessage(JSON.stringify({ sessionId, message: subscribeMessage }));

            ws.sendMessage(
                JSON.stringify({
                    sessionId,
                    message: {
                        type: EMessageType.CLIENT_CAPABILITIES,
                        id: uuidv4(),
                        author: auth.payload.id,
                        content: {
                            platform: 'brainlife',
                            tools: CLIENT_TOOLS,
                        },
                        sentAt: new Date(),
                    },
                })
            );

            const queued = pendingMessages.current;
            pendingMessages.current = [];
            for (const message of queued) {
                ws.sendMessage(JSON.stringify({ sessionId, message }));
            }
        },
        [auth.jwt, auth.payload.id, sessionId]
    );

    const handleOnMessage = useCallback((e: { message: IMessage }) => {
        const message = normalizeMessage(e.message);

        switch (message.type) {
            case EMessageType.MESSAGE_DEFER:
                setMessages((prev) => applyMessageDefer(prev, message.content as { id: string; defer: string }));
                break;

            case EMessageType.CLIENT_TOOL: {
                const clientTool = message.content as IClientTool;

                // Handle panel manipulation tools
                if (isPanelTool(clientTool)) {
                    setPanels((prev) => applyPanelTool(prev, clientTool.tool, clientTool.arguments ?? {}));
                    setPendingToolCalls((prev) => [...prev, buildPanelToolAck(clientTool)]);
                    break;
                }

                if (clientTool.tool === DANDI_TOKEN_TOOL) {
                    setMessages((prev) => [
                        ...completeTrailingReasoning(prev),
                        buildDandiTokenForm(DANDI_TOKEN_TOOL, clientTool.tool_call_id),
                    ]);
                    break;
                }

                const toolFn = PLATFORM_TOOLS[clientTool.platform]?.[clientTool.tool];
                if (toolFn) {
                    const result = toolFn(clientTool.tool_call_id);
                    if (!result) break;
                    if ('type' in result) {
                        setMessages((prev) => [...prev, result]);
                    } else {
                        setPendingToolCalls((prev) => [...prev, result]);
                    }
                }
                break;
            }
            case EMessageType.REASONING_STEP:
                setMessages((prev) => applyReasoningStep(prev, message));
                break;
            case EMessageType.TASK_STATUS:
                setTaskStatuses((prev) => upsertTaskStatus(prev, message.content as ITaskStatus));
                break;
            case EMessageType.PROVENANCE:
                setMessages((prev) => attachProvenance(prev, message));
                break;
            case EMessageType.TEXT:
            case EMessageType.FORM:
            case EMessageType.PLOT:
                setMessages((prev) => appendAgentMessage(prev, message));
                break;
            default:
                console.warn('Unknown message type', message.type);
                break;
        }
    }, []);

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONCLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    const wsURL = useMemo(() => {
        if (!ticket) return undefined;
        return `${import.meta.env.VITE_ASSISTANT_WS_URL}/ws?ticket=${ticket}`;
    }, [ticket]);

    const isLoading =
        getOrCreateSessionIsPending || fetchTicketIsPending || deleteChatSessionIsPending || getChatSessionIsPending;
    const enabled = !!sessionId && !!auth.payload.sub && !!auth.jwt;

    const { isConnected, sendMessage: sendWebsocketMessage } = useWebSocket<{ message: IMessage }>({
        jwt: auth.jwt,
        enabled: enabled && !!wsURL,
        url: wsURL,
        onMessage: handleOnMessage,
        onOpen: handleOnOpen,
        onClose: handleOnClose,
        onError: handleOnError,
    });

    const sendMessage = useCallback(
        (type: EMessageType, content: unknown) => {
            if (!auth.payload.id) return;

            // TODO improve how to get this info
            const toolCall = content as IToolCall | undefined;
            if (
                type === EMessageType.TOOL_CALL &&
                DANDI_TOKEN_TOOLS.has(toolCall?.tool ?? '') &&
                toolCall?.arguments?.token
            ) {
                localStorage.setItem('dandi_token', toolCall.arguments.token);
            }

            const message: IMessage = {
                type,
                id: uuidv4(),
                author: auth.payload.id,
                content,
                sentAt: new Date(),
            };

            if (type === EMessageType.TEXT) {
                setMessages((prev) => [...prev, message]);
            }

            if (!sessionId) {
                pendingMessages.current.push(message);
                void openSession();
                return;
            }

            if (!isConnected) {
                pendingMessages.current.push(message);
                return;
            }

            sendWebsocketMessage(JSON.stringify({ sessionId, message }));
        },
        [auth.payload.id, isConnected, openSession, sendWebsocketMessage, sessionId]
    );

    useEffect(() => {
        if (pendingToolCalls.length === 0) return;
        for (const toolCall of pendingToolCalls) {
            sendMessage(EMessageType.TOOL_CALL, toolCall);
        }
        setPendingToolCalls([]);
    }, [pendingToolCalls, sendMessage]);

    const removePanel = useCallback((id: string) => {
        setPanels((prev) => prev.filter((p) => p.id !== id));
    }, []);

    const dismissTaskStatus = useCallback((jobId: string) => {
        setTaskStatuses((prev) => prev.filter((t) => t.job_id !== jobId));
    }, []);

    // not optimistic: a 404 means the job already finalized and its real status is on the way
    const cancelTask = useCallback(
        (jobId: string) => {
            if (!sessionId) return;
            cancelChatJob({ sessionId, jobId })
                .then(() =>
                    setTaskStatuses((prev) =>
                        prev.map((t) => (t.job_id === jobId ? { ...t, status: 'cancelled' as const } : t))
                    )
                )
                .catch(console.error);
        },
        [sessionId, cancelChatJob]
    );

    const addPanel = useCallback((panel: IPanel) => {
        setPanels((prev) => [...prev.filter((p) => p.id !== panel.id), panel]);
    }, []);

    const focusPanel = useCallback((id: string) => {
        setFocusedPanel((prev) => ({ id, nonce: (prev?.id === id ? prev.nonce : 0) + 1 }));
    }, []);

    const updateMessage = useCallback((id: string, patch: Partial<IMessage>) => {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    }, []);

    // optimistic: message marked immediately, POST is fire-and-forget
    const sendFeedback = useCallback(
        (messageId: string, feedback: 'up' | 'down') => {
            if (!sessionId) return;
            updateMessage(messageId, { feedback });
            sendChatFeedback({ sessionId, messageId, feedback }).catch(console.error);
        },
        [sessionId, sendChatFeedback, updateMessage]
    );

    return {
        isConnected,
        isLoading,
        sessions,
        sessionsLoading,
        currentSessionId: sessionId,
        sendMessage,
        sendFeedback,
        updateMessage,
        addPanel,
        focusedPanel,
        focusPanel,
        messages,
        panels,
        removePanel,
        taskStatuses,
        dismissTaskStatus,
        cancelTask,
        startNewChat,
        loadSession,
        deleteSession,
        shareSession,
    };
}

export default useAssistant;
