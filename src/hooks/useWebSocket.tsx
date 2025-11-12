import { useAuth } from '@/contexts/AuthContext';
import { ITask } from '@/models/Instance.model';
import { useEffect, useRef, useState } from 'react';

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

function useWebSocket<T>({
    url,
    bindEx,
    bindKey,
    enabled = true,
    onMessage,
    onOpen,
    onClose,
    onError,
}: {
    url?: string;
    bindEx?: string;
    bindKey?: string;
    enabled?: boolean;
    onMessage?: (message: T) => void;
    onOpen?: (e: Event) => void;
    onClose?: (e?: CloseEvent) => void;
    onError?: (e: Event) => void;
}) {
    const { auth } = useAuth();
    const [isConnected, setIsConnected] = useState(false);

    const webSocketRef = useRef<{ ws: WebSocket | undefined }>({ ws: undefined });

    const onMessageRef = useRef(onMessage);
    const onOpenRef = useRef(onOpen);
    const onCloseRef = useRef(onClose);
    const onErrorRef = useRef(onError);

    const sendMessage = (message: string | object) => {
        const refState = webSocketRef.current;
        if (!refState.ws || refState.ws.readyState !== WebSocket.OPEN) {
            console.warn('WebSocket is not connected. Cannot send message.');
            return false;
        }

        try {
            const data = typeof message === 'string' ? message : JSON.stringify(message);
            refState.ws.send(data);
            return true;
        } catch (err) {
            console.error('Failed to send WebSocket message:', err);
            return false;
        }
    };

    useEffect(() => {
        onMessageRef.current = onMessage;
        onOpenRef.current = onOpen;
        onCloseRef.current = onClose;
        onErrorRef.current = onError;
    }, [onMessage, onOpen, onClose, onError]);

    /**
     * websocket readyState:
     * 0 - CONNECTING
     * 1 - OPEN
     * 2 - CLOSING
     * 3 - CLOSED
     */

    useEffect(() => {
        if (!enabled || !auth.jwt) return;
        const refState = webSocketRef.current;

        // Close existing connection if deps changed
        if (refState.ws && refState.ws.readyState !== WebSocket.CLOSED) {
            refState.ws.close();
            refState.ws = undefined;
        }

        // Build WebSocket URL
        const protocol = import.meta.env.MODE === 'production' ? 'wss:' : 'ws:';
        const defaultWsUrl = `${protocol}//${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${encodeURIComponent(auth.jwt)}`;
        const wsUrl = url || defaultWsUrl;

        refState.ws = new WebSocket(wsUrl);

        refState.ws.onopen = (e) => {
            if (!refState.ws) return;

            setIsConnected(true);

            // Send bind message only if bindEx and bindKey are provided
            if (bindEx && bindKey) {
                refState.ws.send(
                    JSON.stringify({
                        bind: { ex: bindEx, key: bindKey },
                    })
                );
            }

            onOpenRef.current?.(e);

            refState.ws.onmessage = (message: MessageEvent<string>) => {
                try {
                    const parsedData: T = JSON.parse(message.data);
                    onMessageRef.current?.(parsedData);
                } catch (err) {
                    console.error('WebSocket message parse error:', err);
                    onErrorRef.current?.(new Event('websocket-message-parse-error'));
                }
            };
        };

        refState.ws.onclose = (e) => {
            setIsConnected(false);
            onCloseRef.current?.(e);
            refState.ws = undefined;
        };

        refState.ws.onerror = (e) => {
            if (!refState.ws) return;
            setIsConnected(false);
            refState.ws.close();
            refState.ws = undefined;
            onErrorRef.current?.(e);
        };

        return () => {
            if (refState.ws && refState.ws.readyState !== WebSocket.CLOSED) {
                refState.ws.close();
            }
            setIsConnected(false);
            refState.ws = undefined;
            onCloseRef.current?.();
        };
    }, [enabled, url, bindEx, bindKey, auth.jwt]);

    return { isConnected, sendMessage };
}

export default useWebSocket;
