import { MutableRefObject, useEffect, useRef } from 'react';
import { getAuth } from '@/Auth';
import { ITask } from '@/models/Instance.model';
import { useToast } from '@chakra-ui/react';

export interface IWebSocketMessage {
    headers: any;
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
    onMessage,
    onOpen,
    onClose,
    onError,
}: {
    onMessage?: (message: IWebSocketMessage) => void;
    onOpen?: (
        e: Event,
        wsRef: MutableRefObject<{
            ws: WebSocket | undefined;
        }>
    ) => void;
    onClose?: (e?: CloseEvent) => void;
    onError?: (e: Event) => void;
}) {
    const toast = useToast();
    const { jwt } = getAuth();

    const webSocketRef = useRef<{
        ws: WebSocket | undefined;
    }>({
        ws: undefined,
    });

    useEffect(() => {
        if (webSocketRef.current.ws) return;

        const eventWebSocketURL = `${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${jwt}`;
        webSocketRef.current.ws = new WebSocket(eventWebSocketURL);
        webSocketRef.current.ws.onopen = (e) => {
            if (!webSocketRef.current.ws) return;
            onOpen && onOpen(e, webSocketRef);
        };

        webSocketRef.current.ws.onmessage = (message: MessageEvent<string>) => {
            try {
                const parsedData: IWebSocketMessage = JSON.parse(message.data);
                onMessage && onMessage(parsedData);
            } catch (e) {
                toast({
                    title: 'Error parsing message',
                    description: 'Unrecognized websocket format',
                    status: 'error',
                    position: 'top-right',
                });
            }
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
            if (webSocketRef.current?.ws) {
                webSocketRef.current.ws?.close();
                webSocketRef.current.ws = undefined;
                onClose && onClose();
            }
        };
    }, [jwt, onClose, onError, onMessage, onOpen]);
}

export default useWebSocket;
