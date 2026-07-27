import axiosInstance from '@/axios.config';
import useWebSocket, { IWebSocketController } from '@/hooks/useWebSocket';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    EMessageType,
    EReactPhase,
    IClientTool,
    IMessage,
    IPanel,
    IReasoningMessageContent,
    IReasoningStep,
    IToolCall,
    TContext,
} from '../contexts/AssistantContext.types';
import { normalizeMessage } from '../normalize';
import { useAuth } from '@/contexts/AuthContext';
import useGetOrCreateChatSession from './useGetOrCreateChatSession';
import useFetchTicket from './useFetchTicket';
import useDeleteChat from './useDeleteChat';
import useGetChatSession from './useGetChatSession';
import useListChatSessions, { SESSIONS_QUERY_KEY } from './useListChatSessions';
import useShareChatSession from './useShareChatSession';
import { useQueryClient } from '@tanstack/react-query';
import { v4 as uuidv4 } from 'uuid';

function attachProvenance(messages: IMessage[], provenance: IMessage): IMessage[] {
    let i = -1;
    if (provenance.link) {
        i = messages.findIndex((m) => m.link === provenance.link);
    } else {
        return messages;
    }
    if (i < 0) return messages;
    const next = [...messages];
    next[i] = { ...next[i], provenance: provenance.content };
    return next;
}

export function aggregateReasoningHistory(history: IMessage[]): IMessage[] {
    let result: IMessage[] = [];
    let active: IMessage | null = null;

    for (const msg of history) {
        if (msg.type === EMessageType.PROVENANCE) {
            result = attachProvenance(result, msg);
            continue;
        }
        if (msg.type === EMessageType.REASONING_STEP) {
            const raw = msg.content as IReasoningStep;
            const step: IReasoningStep = { ...raw, id: msg.id };

            if (active) {
                const content = active.content as IReasoningMessageContent;
                content.steps.push(step);
                if (step.phase === EReactPhase.FINAL_ANSWER) {
                    content.complete = true;
                    active = null;
                }
            } else {
                const content: IReasoningMessageContent = {
                    steps: [step],
                    complete: step.phase === EReactPhase.FINAL_ANSWER,
                };
                const aggregate: IMessage = {
                    id: msg.id,
                    type: EMessageType.REASONING,
                    author: msg.author,
                    sentAt: msg.sentAt,
                    content,
                };
                result.push(aggregate);
                active = content.complete ? null : aggregate;
            }
        } else {
            active = null;
            result.push(msg);
        }
    }

    return result;
}

const PANEL_TOOLS = new Set([
    'ui_add_panel',
    'ui_update_panel',
    'ui_remove_panel',
    'ui_clear_panels',
    'ui_open_project',
    'ui_open_dataset',
    'ui_open_pipeline',
]);

// ponytail: no 'analysis'/'publications' — those routes mount ChakraProvider, whose
// document-level CSS reset restyles the whole Assistant page while the panel is open.
const PROJECT_TABS = new Set(['overview', 'data', 'processing', 'processing/pipeline', 'processing/processes']);

// Navigation tools drive a single fixed-id 'ROUTE' panel rendering the app inside a MemoryRouter
export const NAVIGATE_TOOLS: Record<string, (args: Record<string, any>) => string | null> = {
    ui_open_project: (a) =>
        a.projectId ? `/projects/${a.projectId}/${PROJECT_TABS.has(a.tab) ? a.tab : 'overview'}` : null,
    // ponytail: no per-dataset detail route exists — opens the data browser.
    // Upgrade path: append ?dataset=<id> and read it in ProjectData to prefilter the table.
    ui_open_dataset: (a) => (a.projectId ? `/projects/${a.projectId}/data` : null),
    ui_open_pipeline: (a) => (a.projectId ? `/projects/${a.projectId}/processing/pipeline` : null),
};

const NAVIGATOR_PANEL_ID = 'navigator';

function applyPanelTool(panels: IPanel[], tool: string, args: Record<string, any>): IPanel[] {
    const toRoute = NAVIGATE_TOOLS[tool];
    if (toRoute) {
        const route = toRoute(args);
        if (!route) return panels; // ponytail: bad args = no-op; agent still gets a success ack
        // title = route: free orientation display in the panel Card header
        const panel: IPanel = { id: NAVIGATOR_PANEL_ID, title: route, type: 'ROUTE', content: { route } };
        // update in place so repeat navigations don't reorder the panel stack
        return panels.some((p) => p.id === panel.id)
            ? panels.map((p) => (p.id === panel.id ? panel : p))
            : [...panels, panel];
    }
    switch (tool) {
        case 'ui_add_panel': {
            const panel = args as IPanel;
            return [...panels.filter((p) => p.id !== panel.id), panel];
        }
        case 'ui_update_panel':
            return panels.map((p) =>
                p.id === args.id
                    ? {
                          ...p,
                          ...(args.title !== undefined && { title: args.title }),
                          ...(args.content !== undefined && { content: args.content }),
                      }
                    : p
            );
        case 'ui_remove_panel':
            return panels.filter((p) => p.id !== args.id);
        case 'ui_clear_panels':
            return [];
        default:
            return panels;
    }
}

// Rebuild the panel state of a conversation from the ui_* tool calls persisted in its history
export function replayPanels(history: IMessage[]): IPanel[] {
    let panels: IPanel[] = [];
    for (const msg of history) {
        if (msg.type !== EMessageType.CLIENT_TOOL) continue;
        const clientTool = msg.content as IClientTool;
        if (clientTool.platform !== 'brainlife' || !PANEL_TOOLS.has(clientTool.tool)) continue;
        panels = applyPanelTool(panels, clientTool.tool, clientTool.arguments ?? {});
    }
    return panels;
}

const PLATFORM_TOOLS: Record<string, Record<string, () => IMessage | IToolCall | null>> = {
    brainlife: {
        get_client_credential: () => {
            const token = localStorage.getItem('jwt');
            if (!token) return null;
            return { tool: 'brainlife-set_token', arguments: { token }, tool_call_id: null };
        },
    },
};

function useAssistant() {
    const [context, setContext] = useState<TContext | undefined>();
    const [sessionId, setSessionId] = useState<string | undefined>();
    const { sessionId: urlSessionId } = useParams();
    const navigate = useNavigate();
    const { auth } = useAuth();
    const [ticket, setTicket] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [panels, setPanels] = useState<IPanel[]>([]);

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
    const { data: sessions = [], isLoading: sessionsLoading, refetch: refetchSessions } = useListChatSessions();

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
            setContext(session.context);
            // intentionally not setting messages here — callers manage their own message state
        } catch (error) {
            console.error(error);
        }
    }, [getOrCreateSession, fetchTicket]);

    const startNewChat = useCallback(async () => {
        pendingMessages.current = [];
        setMessages([]);
        setPanels([]);
        setFocusedPanel(null);
        setContext(undefined);
        setSessionId(undefined);
        setTicket(undefined);
        navigate('/skai', { replace: true });
        // session is created lazily when the user sends the first message
        await refetchSessions();
    }, [navigate, refetchSessions]);

    const loadSession = useCallback(
        async (id: string) => {
            if (id === sessionId) return;

            pendingMessages.current = [];
            setMessages([]);
            setPanels([]);
            setFocusedPanel(null);
            setContext(undefined);
            setSessionId(undefined);
            setTicket(undefined);

            try {
                const session = await getChatSession(id);
                if (!session) return;
                const newTicket = await fetchTicket();
                if (!newTicket) return;

                setTicket(newTicket);
                setSessionId(session.id);
                setContext(session.context);
                setMessages(aggregateReasoningHistory(session.history));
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
            loadSessionRef.current(urlSessionId);
        }
    }, [urlSessionId]);

    // session → URL: reflect created/loaded sessions as /skai/<session id>
    useEffect(() => {
        if (sessionId && sessionId !== urlSessionId) {
            navigate(`/skai/${sessionId}`, { replace: true });
        }
    }, [sessionId, urlSessionId, navigate]);

    const shareSession = useCallback(async () => {
        if (!sessionId) return null;
        return await shareChatSession(sessionId);
    }, [sessionId, shareChatSession]);

    const deleteSession = useCallback(
        async (id: string) => {
            await deleteChatSession(id);
            queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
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

            const capabilitiesMessage: IMessage = {
                type: EMessageType.CLIENT_CAPABILITIES,
                id: uuidv4(),
                author: auth.payload.id,
                content: {
                    platform: 'brainlife',
                    tools: [
                        {
                            name: 'ui_add_panel',
                            description:
                                'Add or replace a panel in the browser UI. Use this to display content alongside the chat.',
                            arguments: {
                                id: {
                                    type: 'string',
                                    description: 'Unique panel identifier. Reusing an existing ID replaces that panel.',
                                },
                                type: {
                                    type: 'string',
                                    enum: ['PLOT', 'VISUALIZATION', 'TEXT'],
                                    description: 'Panel content type.',
                                },
                                title: { type: 'string', description: '(optional) Panel header title.' },
                                content: {
                                    type: 'object',
                                    description:
                                        'Panel content. For PLOT: { type: "LINE"|"BAR", data: [{x, y}], title?, xLabel?, yLabel? }. For VISUALIZATION: { url: string }. For TEXT: markdown string.',
                                },
                                metadata: {
                                    type: 'object',
                                    description:
                                        '(optional) Additional metadata for the panel. Used by the assistant to understand the panel context.',
                                },
                            },
                        },
                        {
                            name: 'ui_update_panel',
                            description: 'Update the title or content of an existing panel.',
                            arguments: {
                                id: { type: 'string', description: 'ID of the panel to update.' },
                                title: { type: 'string', description: '(optional) New title.' },
                                content: {
                                    type: 'object',
                                    description:
                                        '(optional) Panel content. For PLOT: { type: "LINE"|"BAR", data: [{x, y}], title?, xLabel?, yLabel? }. For VISUALIZATION: { url: string }. For TEXT: markdown string.',
                                },
                            },
                        },
                        {
                            name: 'ui_remove_panel',
                            description: 'Remove a specific panel from the browser UI.',
                            arguments: {
                                id: { type: 'string', description: 'ID of the panel to remove.' },
                            },
                        },
                        {
                            name: 'ui_clear_panels',
                            description: 'Remove all panels from the browser UI.',
                            arguments: {},
                        },
                        {
                            name: 'ui_open_project',
                            description:
                                'Open a project page in the app navigator panel beside the chat, so the user can see it. Repeat calls navigate the same panel.',
                            arguments: {
                                projectId: { type: 'string', description: 'Project ID.' },
                                tab: {
                                    type: 'string',
                                    enum: [
                                        'overview',
                                        'data',
                                        'processing',
                                        'processing/pipeline',
                                        'processing/processes',
                                    ],
                                    description: '(optional) Project section to open. Defaults to overview.',
                                },
                            },
                        },
                        {
                            name: 'ui_open_dataset',
                            description:
                                "Open a project's data browser showing its datasets in the navigator panel. (No per-dataset detail page exists; shows the dataset table.)",
                            arguments: {
                                projectId: { type: 'string', description: 'Project ID that owns the datasets.' },
                            },
                        },
                        {
                            name: 'ui_open_pipeline',
                            description: "Open a project's pipeline builder in the navigator panel.",
                            arguments: {
                                projectId: { type: 'string', description: 'Project ID.' },
                            },
                        },
                    ],
                },
                sentAt: new Date(),
            };
            ws.sendMessage(JSON.stringify({ sessionId, message: capabilitiesMessage }));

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
                setMessages((prev) => {
                    return prev.map((m) => {
                        if (m.id === message.content.id) {
                            return { ...m, id: message.content.defer };
                        } else {
                            return m;
                        }
                    });
                });
                break;

            case EMessageType.CLIENT_TOOL: {
                const clientTool = message.content as IClientTool;

                // Handle panel manipulation tools
                if (clientTool.platform === 'brainlife' && PANEL_TOOLS.has(clientTool.tool)) {
                    setPanels((prev) => applyPanelTool(prev, clientTool.tool, clientTool.arguments ?? {}));
                    // navigate tools with bad args (e.g. missing projectId) change nothing —
                    // tell the agent so it retries instead of narrating a panel nobody sees
                    const failedNavigation =
                        clientTool.tool in NAVIGATE_TOOLS &&
                        !NAVIGATE_TOOLS[clientTool.tool](clientTool.arguments ?? {});
                    setPendingToolCalls((prev) => [
                        ...prev,
                        {
                            tool: 'noop',
                            arguments: failedNavigation
                                ? { success: 'false', error: 'Invalid arguments: projectId is required.' }
                                : { success: 'true' },
                            tool_call_id: clientTool.tool_call_id,
                        },
                    ]);
                    break;
                }

                const toolFn = PLATFORM_TOOLS[clientTool.platform]?.[clientTool.tool];
                if (toolFn) {
                    const toolCall = toolFn();
                    if (toolCall) {
                        setPendingToolCalls((prev) => [...prev, toolCall]);
                    }
                }
                break;
            }
            case EMessageType.REASONING_STEP: {
                const raw = message.content as IReasoningStep;
                const step: IReasoningStep = { ...raw, id: message.id };
                setMessages((prev) => {
                    const last = prev[prev.length - 1];
                    if (last && last.type === EMessageType.REASONING) {
                        const lastContent = last.content as IReasoningMessageContent;
                        if (!lastContent.complete) {
                            const existingIdx = lastContent.steps.findIndex((s) => s.id === step.id);
                            const nextSteps =
                                existingIdx >= 0
                                    ? lastContent.steps.map((s, i) => (i === existingIdx ? step : s))
                                    : [...lastContent.steps, step];
                            const updated: IMessage = {
                                ...last,
                                content: {
                                    steps: nextSteps,
                                    complete: step.phase === EReactPhase.FINAL_ANSWER,
                                } as IReasoningMessageContent,
                            };
                            return [...prev.slice(0, -1), updated];
                        }
                    }
                    const aggregate: IMessage = {
                        id: message.id,
                        type: EMessageType.REASONING,
                        author: message.author,
                        sentAt: message.sentAt,
                        content: {
                            steps: [step],
                            complete: step.phase === EReactPhase.FINAL_ANSWER,
                        } as IReasoningMessageContent,
                    };
                    return [...prev, aggregate];
                });
                break;
            }
            case EMessageType.PROVENANCE:
                setMessages((prev) => attachProvenance(prev, message));
                break;
            case EMessageType.TEXT:
            case EMessageType.PLOT:
                setMessages((prev) => {
                    return [...prev.filter((m) => m.id !== message.id), message];
                });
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
        enabled: enabled && !!wsURL,
        url: wsURL,
        onMessage: handleOnMessage,
        onOpen: handleOnOpen,
        onClose: handleOnClose,
        onError: handleOnError,
    });

    const sendMessage = useCallback(
        (type: EMessageType, content: any) => {
            if (!auth.payload.id) return;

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
                openSession();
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

    const addPanel = useCallback((panel: IPanel) => {
        setPanels((prev) => [...prev.filter((p) => p.id !== panel.id), panel]);
    }, []);

    const focusPanel = useCallback((id: string) => {
        setFocusedPanel((prev) => ({ id, nonce: (prev?.id === id ? prev.nonce : 0) + 1 }));
    }, []);

    const injectMessage = useCallback((message: IMessage) => {
        setMessages((prev) => [...prev, message]);
    }, []);

    const updateMessage = useCallback((id: string, patch: Partial<IMessage>) => {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    }, []);

    // optimistic: message marked immediately, POST is fire-and-forget
    const sendFeedback = useCallback(
        (messageId: string, feedback: 'up' | 'down') => {
            if (!sessionId) return;
            updateMessage(messageId, { feedback });
            axiosInstance
                .post(
                    `${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/messages/${messageId}/feedback`,
                    { feedback }
                )
                .catch(console.error);
        },
        [sessionId, updateMessage]
    );

    return {
        isConnected,
        isLoading,
        sessions,
        sessionsLoading,
        currentSessionId: sessionId,
        sendMessage,
        sendFeedback,
        injectMessage,
        updateMessage,
        addPanel,
        focusedPanel,
        focusPanel,
        messages,
        panels,
        removePanel,
        startNewChat,
        loadSession,
        deleteSession,
        shareSession,
    };
}

export default useAssistant;
