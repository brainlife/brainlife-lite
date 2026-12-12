import { useAuth } from '@/contexts/AuthContext';
import { ITask } from '@/domains/instance/Instance.model';
import { useCallback, useEffect, useRef, useState } from 'react';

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

export interface IWebSocketController {
    sendMessage: (message: string | object) => boolean;
    isConnected: boolean;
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
    onMessage?: (message: T, controller: IWebSocketController) => void;
    onOpen?: (e: Event, controller: IWebSocketController) => void;
    onClose?: (e: CloseEvent | undefined, controller: IWebSocketController) => void;
    onError?: (e: Event, controller: IWebSocketController) => void;
}) {
    const { auth } = useAuth();
    const [isConnected, setIsConnected] = useState(false);

    const webSocketRef = useRef<{ ws: WebSocket | undefined }>({ ws: undefined });

    const onMessageRef = useRef(onMessage);
    const onOpenRef = useRef(onOpen);
    const onCloseRef = useRef(onClose);
    const onErrorRef = useRef(onError);

    const sendMessage = useCallback((message: string | object) => {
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
    }, []);

    // Create controller object that will be passed to callbacks
    const controllerRef = useRef<IWebSocketController>({
        sendMessage,
        isConnected: false,
    });

    // Update controller with latest values
    controllerRef.current.sendMessage = sendMessage;
    controllerRef.current.isConnected = isConnected;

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
        const controller = controllerRef.current;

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
            controller.isConnected = true;

            // Send bind message only if bindEx and bindKey are provided
            if (bindEx && bindKey) {
                refState.ws.send(
                    JSON.stringify({
                        bind: { ex: bindEx, key: bindKey },
                    })
                );
            }

            onOpenRef.current?.(e, controller);

            refState.ws.onmessage = (message: MessageEvent<string>) => {
                try {
                    const parsedData: T = JSON.parse(message.data);
                    onMessageRef.current?.(parsedData, controller);
                } catch (err) {
                    console.error('WebSocket message parse error:', err);
                    onErrorRef.current?.(new Event('websocket-message-parse-error'), controller);
                }
            };
        };

        refState.ws.onclose = (e) => {
            setIsConnected(false);
            controller.isConnected = false;
            onCloseRef.current?.(e, controller);
            refState.ws = undefined;
        };

        refState.ws.onerror = (e) => {
            if (!refState.ws) return;
            setIsConnected(false);
            controller.isConnected = false;
            refState.ws.close();
            refState.ws = undefined;
            onErrorRef.current?.(e, controller);
        };

        return () => {
            if (refState.ws && refState.ws.readyState !== WebSocket.CLOSED) {
                refState.ws.close();
            }
            setIsConnected(false);
            controller.isConnected = false;
            refState.ws = undefined;
            onCloseRef.current?.(undefined, controller);
        };
    }, [enabled, url, bindEx, bindKey, auth.jwt]);

    return { isConnected, sendMessage };
}

export default useWebSocket;
