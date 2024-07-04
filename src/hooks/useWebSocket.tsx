import { useEffect, useRef } from 'react';
import { getAuth } from '../Auth';
import { ITask } from '../models/Analysis.model';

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
    instanceId,
    onMessage,
    onOpen,
    onClose,
    onError,
}: {
    instanceId: string | undefined;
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

    useEffect(() => {
        if (!instanceId) return;
        if (webSocketRef.current.ws) return;

        const eventWebSocketURL = `${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${jwt}`;
        webSocketRef.current.ws = new WebSocket(eventWebSocketURL);

        webSocketRef.current.ws.onopen = (e) => {
            if (!webSocketRef.current.ws) return;
            webSocketRef.current.ws.send(
                JSON.stringify({
                    bind: { ex: `wf.task`, key: `${instanceId}.#` },
                })
            );
            onOpen && onOpen(e);
        };

        webSocketRef.current.ws.onmessage = (message: MessageEvent<string>) => {
            const parsedData: IWebSocketMessage = JSON.parse(message.data);
            if (parsedData.dinfo.exchange === `wf.task` && parsedData.msg.service === 'brainlife/ga-launcher') {
                onMessage && onMessage(parsedData);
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
    }, [instanceId, jwt, onClose, onError, onMessage, onOpen]);
}

export default useWebSocket;
