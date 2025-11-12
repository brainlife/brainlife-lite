import useWebSocket from '@/hooks/useWebSocket';
import { useCallback, useMemo, useState } from 'react';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';

function useAssistantWebSocket(enabled: boolean) {
    const [ticket, setTicket] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<IMessage[]>([]);

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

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
        return `wss:${import.meta.env.VITE_ASSISTANT_WS_URL}ws?ticket=${ticket}`;
    }, [ticket]);

    const wsStuff = useWebSocket<{ message: IMessage }>({
        enabled: enabled && !!wsURL,
        url: wsURL,
        onMessage: handleOnMessage,
        onOpen: handleOnOpen,
        onClose: handleOnClose,
        onError: handleOnError,
    });

    return { ...wsStuff, setTicket, messages, setMessages };
}

export default useAssistantWebSocket;
