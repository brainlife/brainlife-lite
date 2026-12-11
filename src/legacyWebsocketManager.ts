import { ITask } from '@/domains/instance/Instance.model';

export interface ILegacyWebSocketMessage {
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

const activeWebsockets: { [bindKey: string]: WebSocket } = {};

const legacyCreateNewWebsocket = (bindKey: string, jwt: string) => {
    if (!jwt) throw new Error('no jwt');
    const protocol = import.meta.env.MODE === 'production' ? 'wss:' : 'ws:';
    const eventWebSocketURL = `${protocol}${import.meta.env.VITE_EVENT_WS_URL}subscribe?jwt=${jwt}`;
    const newWebSocket = new WebSocket(eventWebSocketURL);
    activeWebsockets[bindKey] = newWebSocket;
    return newWebSocket;
};

const legacyRegisterFunctionsWithWebsocket = (
    websocket: WebSocket,
    bindEx: string,
    bindKey: string,
    onOpen: (e: Event) => void,
    onError: (e: Event) => void,
    onClose: (e: CloseEvent) => void,
    onMessage: (message: ILegacyWebSocketMessage) => void
) => {
    websocket.onopen = (e) => {
        websocket.send(
            JSON.stringify({
                bind: { ex: bindEx, key: bindKey },
            })
        );
        if (onOpen) onOpen(e);
    };

    websocket.onmessage = (message: MessageEvent<string>) => {
        try {
            const parsedData: ILegacyWebSocketMessage = JSON.parse(message.data);
            if (onMessage) onMessage(parsedData);
        } catch {
            throw new Error('could not parsed incoming message');
        }
    };

    websocket.onclose = (e) => {
        if (onClose) onClose(e);
    };

    websocket.onerror = (e) => {
        websocket.close();
        delete activeWebsockets[bindKey];
        if (onError) onError(e);
    };
};

const legacyInitWebsocket = (
    bindEx: string,
    bindKey: string | undefined,
    jwt: string | undefined,
    onOpen: (e: Event) => void,
    onError: (e: Event) => void,
    onClose: (e: CloseEvent) => void,
    onMessage: (message: ILegacyWebSocketMessage) => void
) => {
    if (!jwt) throw new Error('no jwt');
    if (!bindKey) throw new Error('no bindKey');

    let websocket: WebSocket;
    if (activeWebsockets[bindKey]) {
        websocket = activeWebsockets[bindKey];
    } else {
        websocket = legacyCreateNewWebsocket(bindKey, jwt);
    }
    legacyRegisterFunctionsWithWebsocket(websocket, bindEx, bindKey, onOpen, onError, onClose, onMessage);
};

const legacyUnsubscribeWebsocket = (bindKey: string | undefined) => {
    if (!bindKey) return;

    const websocket = activeWebsockets[bindKey];
    if (!websocket) return;
    if (websocket.readyState !== 1) return;
    websocket.close();
    delete activeWebsockets[bindKey];
};

export { legacyInitWebsocket, legacyUnsubscribeWebsocket };
