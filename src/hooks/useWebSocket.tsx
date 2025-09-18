import { useAuth } from '@/contexts/AuthContext';
import { ITask } from '@/models/Instance.model';
import { useEffect, useRef } from 'react';

export interface IWebSocketMessage {
    headers: unknown;
    dinfo: {
        contentType: string;
        queue: string;
        deliveryTag: {
            type: string;
            data: number[];
        };
        redelivered: boolean;
        exchange: string;
        routingKey: string;
        consumerTag: string;
    };
    msg: ITask;
}

function useWebSocket({
    bindEx,
    bindKey,
    onMessage,
    onOpen,
    onClose,
    onError,
}: {
    bindEx: string;
    bindKey: string | undefined;
    onMessage?: (message: IWebSocketMessage) => void;
    onOpen?: (e: Event) => void;
    onClose?: (e?: CloseEvent) => void;
    onError?: (e: Event) => void;
}) {
    const { auth } = useAuth();

    const webSocketRef = useRef<{
        ws: WebSocket | undefined;
    }>({
        ws: undefined,
    });

    /**
     * websocket readyState:
     * 0 - CONNECTING
     * 1 - OPEN
     * 2 - CLOSING
     * 3 - CLOSED
     */

    useEffect(() => {
        if (!bindKey || !auth.jwt) return;
        const refState = webSocketRef.current;
        if (refState.ws !== undefined) return;
        const protocol = import.meta.env.MODE === 'production' ? 'wss:' : 'ws:';
        const eventWebSocketURL = `${protocol}${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${auth.jwt}`;
        refState.ws = new WebSocket(eventWebSocketURL);
        refState.ws.onopen = (e) => {
            if (!refState.ws) return;
            if (refState.ws.readyState === 0) return;
            refState.ws?.send(
                JSON.stringify({
                    bind: { ex: bindEx, key: bindKey },
                })
            );
            onOpen && onOpen(e);
            refState.ws.onmessage = (message: MessageEvent<string>) => {
                try {
                    const parsedData: IWebSocketMessage = JSON.parse(message.data);
                    onMessage && onMessage(parsedData);
                } catch (e) {
                    throw new Error('could not parse incoming message');
                }
            };
        };

        refState.ws.onclose = (e) => {
            onClose && onClose(e);
        };

        refState.ws.onerror = (e) => {
            if (!refState.ws) return;
            refState.ws.close();
            refState.ws = undefined;
            onError && onError(e);
        };

        return () => {
            if (refState.ws && refState.ws.readyState === 1) {
                refState.ws.close();
                refState.ws = undefined;
                onClose && onClose();
            }
        };
    }, [onClose, onError, onMessage, onOpen, bindEx, bindKey, auth.jwt]);
}

export default useWebSocket;
