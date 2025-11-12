import { useAuth } from '@/contexts/AuthContext';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import useAssistantWebSocket from '../hooks/useAssistantWebSocket';
import useDeleteChat from '../hooks/useDeleteChat';
import useFetchTicket from '../hooks/useFetchTicket';
import useGetOrCreateChatSession from '../hooks/useGetOrCreateChatSession';
import { EMessageType, IMessage, TContext } from './AssistantContext.types';

export interface IAssistantContext {
    messages: IMessage[];
    isLoading: boolean;
    startNewChat: () => Promise<void>;
    sendMessage: (type: EMessageType, content: any) => void;
}

const AssistantContext = createContext<IAssistantContext | undefined>(undefined);

export function AssistantProvider({ children }: { children: React.ReactNode }) {
    const [context, setContext] = useState<TContext | undefined>();
    const [sessionId, setSessionId] = useState<string | undefined>();
    const { auth } = useAuth();
    const {
        isConnected,
        setTicket,
        messages,
        setMessages,
        sendMessage: sendWebsocketMessage,
    } = useAssistantWebSocket(!!sessionId && !!auth.payload.sub && !!auth.jwt);

    const { mutateAsync: getOrCreateSession, isPending: getOrCreateSessionIsPending } = useGetOrCreateChatSession();
    const { mutateAsync: fetchTicket, isPending: fetchTicketIsPending } = useFetchTicket();
    const { mutateAsync: deleteChatSession, isPending: deleteChatSessionIsPending } = useDeleteChat();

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

    const sendMessage = useCallback(
        (type: EMessageType, content: any) => {
            if (!isConnected || !auth.payload.sub || !sessionId) return;

            const message: IMessage = {
                type,
                id: uuidv4(),
                author: auth.payload.sub.toString(),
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
        [auth.payload.sub, isConnected, sendWebsocketMessage, sessionId, setMessages]
    );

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
        if (initialized.current) return;
        initialized.current = true;
        startNewChat();
    }, [startNewChat]);

    const isLoading = getOrCreateSessionIsPending || fetchTicketIsPending || deleteChatSessionIsPending;

    return (
        <AssistantContext.Provider value={{ isLoading, messages, sendMessage, startNewChat }}>
            {children}
        </AssistantContext.Provider>
    );
}
export function useAssistant(): IAssistantContext {
    const context = useContext(AssistantContext);
    if (!context) {
        throw new Error('useAssistant must be used within an AssistantProvider');
    }
    return context;
}
