export enum EMessageType {
    TEXT = 'TEXT',
    PLOT = 'PLOT',
    VISUALIZATION = 'VISUALIZATION',
    MESSAGE_DEFER = 'MESSAGE_DEFER',
    CONTEXT = 'CONTEXT',
    SUBSCRIBE = 'SUBSCRIBE',
}

export interface IMessage {
    id: string;
    type: EMessageType;
    author: string | 'AGENT';
    content: any;
    sentAt: Date;
}

export interface IContextObject {
    hash: string;
    object: any;
}

export type ISessionContext = {
    token: string;
};

export type TPlotMessageContent = {
    type: 'LINE' | 'BAR';
    data: {
        x: string;
        y: number;
    }[];
};

export type TContext = { [key: string]: IContextObject } & { session: ISessionContext } & TPlotMessageContent;

export interface IChatSession {
    id: string;
    name: string;
    user: string;
    history: IMessage[];
    context: TContext;
}
