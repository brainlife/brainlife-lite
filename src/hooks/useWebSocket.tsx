import { getAuth } from '@/Auth';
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
    const { jwt } = getAuth();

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
        if (!bindKey) return;
        if (webSocketRef.current.ws !== undefined) return;
        const protocol = import.meta.env.MODE === 'production' ? 'wss:' : 'ws:';
        const eventWebSocketURL = `${protocol}${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${jwt}`;
        webSocketRef.current.ws = new WebSocket(eventWebSocketURL);
        webSocketRef.current.ws.onopen = (e) => {
            if (!webSocketRef.current.ws) return;
            if (webSocketRef.current.ws.readyState === 0) return;
            webSocketRef.current.ws?.send(
                JSON.stringify({
                    bind: { ex: bindEx, key: bindKey },
                })
            );
            onOpen && onOpen(e);
            webSocketRef.current.ws.onmessage = (message: MessageEvent<string>) => {
                try {
                    const parsedData: IWebSocketMessage = JSON.parse(message.data);
                    onMessage && onMessage(parsedData);
                } catch (e) {
                    throw new Error('could not parsed incoming message');
                }
            };
        };

        webSocketRef.current.ws.onclose = (e) => {
            onClose && onClose(e);
        };

        webSocketRef.current.ws.onerror = (e) => {
            if (!webSocketRef.current.ws) return;
            webSocketRef.current.ws.close();
            webSocketRef.current.ws = undefined;
            onError && onError(e);
        };

        return () => {
            if (webSocketRef.current?.ws && webSocketRef.current.ws.readyState === 1) {
                webSocketRef.current.ws?.close();
                webSocketRef.current.ws = undefined;
                onClose && onClose();
            }
        };
    }, [jwt, onClose, onError, onMessage, onOpen, bindEx, bindKey]);
}

export default useWebSocket;
