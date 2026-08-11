import axiosInstance from '@/axios.config';
import useWebSocket, { IWebSocketController } from '@/hooks/useWebSocket';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    EInputType,
    EMessageType,
    EReactPhase,
    IClientTool,
    IForm,
    IMessage,
    IPanel,
    IReasoningMessageContent,
    IReasoningStep,
    ITaskStatus,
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
            if (active) {
                // any non-reasoning message ends the reasoning turn
                (active.content as IReasoningMessageContent).complete = true;
                active = null;
            }
            result.push(msg);
        }
    }

    return result;
}

function completeTrailingReasoning(messages: IMessage[]): IMessage[] {
    return [
        ...messages.map((m) => {
            if (m.type === EMessageType.REASONING) {
                const content = m.content as IReasoningMessageContent;
                return { ...m, content: { ...content, complete: true } };
            }
            return m;
        }),
    ];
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

const PROJECT_TABS = new Set(['overview', 'data', 'processing', 'processing/pipeline', 'processing/processes']);

// Agents pass project *names* here when unchecked; only a real ObjectId routes anywhere useful
const isObjectId = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{24}$/i.test(s);

// Navigation tools drive a single fixed-id 'ROUTE' panel rendering the app inside a MemoryRouter
export const NAVIGATE_TOOLS: Record<string, (args: Record<string, any>) => string | null> = {
    ui_open_project: (a) =>
        isObjectId(a.projectId) ? `/projects/${a.projectId}/${PROJECT_TABS.has(a.tab) ? a.tab : 'overview'}` : null,
    ui_open_dataset: (a) =>
        isObjectId(a.projectId) && isObjectId(a.datasetId) ? `/projects/${a.projectId}/data/${a.datasetId}` : null,
    ui_open_pipeline: (a) => (isObjectId(a.projectId) ? `/projects/${a.projectId}/processing/pipeline` : null),
};

const NAVIGATOR_PANEL_ID = 'navigator';

function applyPanelTool(panels: IPanel[], tool: string, args: Record<string, any>): IPanel[] {
    const toRoute = NAVIGATE_TOOLS[tool];
    if (toRoute) {
        const route = toRoute(args);
        if (!route) return panels; // bad args = no-op; the CLIENT_TOOL handler reports the failure back to the agent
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

const DANDI_TOKEN_TOOL = 'set_dandi_token';
const DANDI_TOKEN_TOOLS = new Set([DANDI_TOKEN_TOOL, 'dandi-set_token']);

function buildDandiTokenForm(tool: string, tool_call_id: string | null): IMessage {
    const id = uuidv4();
    const form: IForm = {
        id,
        submitLabel: 'Save token',
        clientTool: { tool, tool_call_id },
        fields: [
            {
                id: 'token',
                type: EInputType.TEXT_INPUT,
                label: 'DANDI API token',
                required: true,
                secret: true,
                placeholder: 'Paste your DANDI API token',
            },
        ],
    };
    return { id, type: EMessageType.FORM, author: 'AGENT', content: form, sentAt: new Date() };
}

const PLATFORM_TOOLS: Record<string, Record<string, (tool_call_id: string | null) => IMessage | IToolCall | null>> = {
    brainlife: {
        get_client_credential: () => {
            const token = localStorage.getItem('jwt');
            if (!token) return null;
            return { tool: 'brainlife-set_token', arguments: { token }, tool_call_id: null };
        },
    },
    dandi: {
        get_client_credential: (tool_call_id) => {
            const token = localStorage.getItem('dandi_token');
            if (!token) return buildDandiTokenForm('dandi-set_token', tool_call_id);
            return { tool: 'dandi-set_token', arguments: { token }, tool_call_id: null };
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
        setTaskStatuses([]);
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
            setTaskStatuses([]);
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

            ws.sendMessage(
                JSON.stringify({
                    sessionId,
                    message: {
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
                                            description:
                                                'Unique panel identifier. Reusing an existing ID replaces that panel.',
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
                                        projectId: {
                                            type: 'string',
                                            description:
                                                'Project ID: a 24-hex MongoDB ObjectId. NOT the project name — resolve names with brainlife-search_projects first.',
                                        },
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
                                        "Open a project's data browser in the navigator panel. Pass datasetId to open that dataset's detail modal on top of it.",
                                    arguments: {
                                        projectId: {
                                            type: 'string',
                                            description:
                                                'Project ID that owns the datasets: a 24-hex MongoDB ObjectId. NOT the project name — resolve names with brainlife-search_projects first.',
                                        },
                                        datasetId: {
                                            type: 'string',
                                            description: 'Dataset ID (MongoDB ObjectId) to open its detail modal.',
                                        },
                                    },
                                },
                                {
                                    name: 'ui_open_pipeline',
                                    description: "Open a project's pipeline builder in the navigator panel.",
                                    arguments: {
                                        projectId: {
                                            type: 'string',
                                            description:
                                                'Project ID: a 24-hex MongoDB ObjectId. NOT the project name — resolve names with brainlife-search_projects first.',
                                        },
                                    },
                                },
                            ],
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
                                ? {
                                      success: 'false',
                                      error: 'Invalid projectId: must be a 24-hex MongoDB ObjectId, not a project name. Resolve the name to an ID with brainlife-search_projects first, then retry.',
                                  }
                                : { success: 'true' },
                            tool_call_id: clientTool.tool_call_id,
                        },
                    ]);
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
            case EMessageType.TASK_STATUS: {
                const status = message.content as ITaskStatus;
                setTaskStatuses((prev) => {
                    const i = prev.findIndex((t) => t.job_id === status.job_id);
                    return i >= 0 ? prev.map((t, j) => (j === i ? status : t)) : [...prev, status];
                });
                break;
            }
            case EMessageType.PROVENANCE:
                setMessages((prev) => attachProvenance(prev, message));
                break;
            case EMessageType.TEXT:
            case EMessageType.FORM:
            case EMessageType.PLOT:
                setMessages((prev) => [...completeTrailingReasoning(prev.filter((m) => m.id !== message.id)), message]);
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

            // TODO improve how to get this info
            if (type === EMessageType.TOOL_CALL && DANDI_TOKEN_TOOLS.has(content?.tool) && content.arguments?.token) {
                localStorage.setItem('dandi_token', content.arguments.token);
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

    const dismissTaskStatus = useCallback((jobId: string) => {
        setTaskStatuses((prev) => prev.filter((t) => t.job_id !== jobId));
    }, []);

    // not optimistic: a 404 means the job already finalized and its real status is on the way
    const cancelTask = useCallback(
        (jobId: string) => {
            if (!sessionId) return;
            axiosInstance
                .delete(`${import.meta.env.VITE_ASSISTANT_API_URL}/sessions/${sessionId}/jobs/${jobId}`)
                .then(() =>
                    setTaskStatuses((prev) =>
                        prev.map((t) => (t.job_id === jobId ? { ...t, status: 'cancelled' as const } : t))
                    )
                )
                .catch(console.error);
        },
        [sessionId]
    );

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
