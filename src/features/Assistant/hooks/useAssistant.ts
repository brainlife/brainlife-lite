import useWebSocket, { IWebSocketController } from '@/hooks/useWebSocket';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMessageType, IClientTool, IMessage, IToolCall, TContext } from '../contexts/AssistantContext.types';
import { useAuth } from '@/contexts/AuthContext';
import useGetOrCreateChatSession from './useGetOrCreateChatSession';
import useFetchTicket from './useFetchTicket';
import useDeleteChat from './useDeleteChat';
import { v4 as uuidv4 } from 'uuid';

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
    const { auth } = useAuth();
    const [ticket, setTicket] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<IMessage[]>([]);

    const [pendingToolCalls, setPendingToolCalls] = useState<(IMessage | IToolCall)[]>([]);

    const {
        mutateAsync: getOrCreateSession,
        isPending: getOrCreateSessionIsPending,
        reset: resetGetOrCreateSession,
    } = useGetOrCreateChatSession();
    const { mutateAsync: fetchTicket, isPending: fetchTicketIsPending } = useFetchTicket();
    const { mutateAsync: deleteChatSession, isPending: deleteChatSessionIsPending } = useDeleteChat();

    useEffect(() => {
        // nasty bug – if I don't do this, then getOrCreateSessionIsPending will be stuck on true even though it completes
        // due to React StrictMode. Not sure why...
        resetGetOrCreateSession();
    }, [resetGetOrCreateSession]);

    const openSession = useCallback(async () => {
        try {
            const session = await getOrCreateSession();
            if (!session) return;
            const ticket = await fetchTicket();
            if (!ticket) return;

            setTicket(ticket);
            setSessionId(session.id);
            setContext(session.context);
            setMessages(session.history);
        } catch (error) {
            console.error(error);
        }
    }, [getOrCreateSession, fetchTicket, setTicket, setMessages]);

    const startNewChat = useCallback(async () => {
        setMessages([]);
        setContext(undefined);

        if (sessionId) {
            await deleteChatSession(sessionId);
            setSessionId(undefined);
        }

        await openSession();
    }, [setMessages, sessionId, openSession, deleteChatSession]);

    const initialized = useRef(false);
    useEffect(() => {
        if (initialized.current || !auth.payload.id) return;
        initialized.current = true;
        startNewChat();
    }, [startNewChat, auth.payload.id]);

    const handleOnOpen = useCallback(
        (e: Event, ws: IWebSocketController) => {
            console.log('ONOPEN', e);
            if (!auth.payload.id || !sessionId) return;

            const message: IMessage = {
                type: EMessageType.SUBSCRIBE,
                id: uuidv4(),
                author: auth.payload.id,
                content: auth.jwt,
                sentAt: new Date(),
            };
            ws.sendMessage(
                JSON.stringify({
                    sessionId: sessionId,
                    message,
                })
            );
        },
        [auth.jwt, auth.payload.id, sessionId]
    );

    const handleOnMessage = useCallback((e: { message: IMessage }) => {
        const message = e.message;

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
                console.log('Received CLIENT_TOOL message', clientTool);
                const toolFn = PLATFORM_TOOLS[clientTool.platform]?.[clientTool.tool];
                if (toolFn) {
                    const toolCall = toolFn();
                    if (toolCall) {
                        setPendingToolCalls((prev) => [...prev, toolCall]);
                    }
                }
                break;
            }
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

    const isLoading = getOrCreateSessionIsPending || fetchTicketIsPending || deleteChatSessionIsPending;
    const enabled = !!sessionId && !!auth.payload.sub && !!auth.jwt;

    const { isConnected, sendMessage: sendWebsocketMessage } = useWebSocket<{ message: IMessage }>({
        enabled: enabled && !!wsURL,
        url: wsURL,
        onMessage: handleOnMessage,
        onOpen: handleOnOpen,
        onClose: handleOnClose,
        onError: handleOnError,
    });

    // sendMessage is a wrapper around sendWebsocketMessage that adds the message to the messages state and sends the message to the websocket
    const sendMessage = useCallback(
        (type: EMessageType, content: any) => {
            if (!isConnected || !auth.payload.id || !sessionId) return;

            const message: IMessage = {
                type,
                id: uuidv4(),
                author: auth.payload.id,
                content,
                sentAt: new Date(),
            };

            if (type === EMessageType.TEXT) {
                setMessages((prev) => {
                    return [...prev, message];
                });
            }

            sendWebsocketMessage(
                JSON.stringify({
                    sessionId,
                    message,
                })
            );
        },
        [auth.payload.id, isConnected, sendWebsocketMessage, sessionId, setMessages]
    );

    useEffect(() => {
        if (pendingToolCalls.length === 0) return;
        for (const toolCall of pendingToolCalls) {
            sendMessage(EMessageType.TOOL_CALL, toolCall);
        }
        setPendingToolCalls([]);
    }, [pendingToolCalls, sendMessage]);

    return { isConnected, isLoading, sendMessage, messages, startNewChat };
}

export default useAssistant;
