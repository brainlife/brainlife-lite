export enum EMessageType {
    TEXT = 'TEXT',
    PLOT = 'PLOT',
    VISUALIZATION = 'VISUALIZATION',
    PLAN = 'PLAN',
    REASONING = 'REASONING',
    REASONING_STEP = 'REASONING_STEP',
    MESSAGE_DEFER = 'MESSAGE_DEFER',
    CONTEXT = 'CONTEXT',
    SUBSCRIBE = 'SUBSCRIBE',

    CLIENT_TOOL = 'CLIENT_TOOL',
    CLIENT_CAPABILITIES = 'CLIENT_CAPABILITIES',
    TOOL_CALL = 'TOOL_CALL',
}

export enum EReactPhase {
    PLANNING = 'planning',
    THOUGHT = 'thought',
    TOOL_CONSIDERATION = 'tool_consideration',
    ACTION = 'action',
    OBSERVATION = 'observation',
    FINAL_ANSWER = 'final_answer',
}

export interface IReasoningStep {
    id?: string;
    phase: EReactPhase;
    content: string;
    tool_name: string | null;
    tool_arguments: Record<string, unknown> | null;
    tool_result: Record<string, unknown> | null;
    considered_tools: { name: string; reason: string }[] | null;
    iteration: number;
    start_time: number;
    elapsed_time: number;
}

export interface IReasoningMessageContent {
    steps: IReasoningStep[];
    complete: boolean;
}

export interface IMcpCall {
    server: string;
    tool: string;
    args?: Record<string, any>;
}

export interface IPlanStep {
    label: string;
    calls: IMcpCall[];
}

export interface IPlanMessageContent {
    steps: IPlanStep[];
    doneCount: number;
    currentStepCalls?: number;
    status?: string;
    complete?: boolean;
}

export interface IMessage {
    id: string;
    type: EMessageType;
    author: string | 'AGENT';
    content: any;
    sentAt: Date;
}

export interface IClientTool {
    platform: string;
    tool: string;
    tool_call_id: string | null;
    arguments?: Record<string, any>;
}

export type TPanelType = 'PLOT' | 'VISUALIZATION' | 'TEXT' | 'REASONING';

export interface IPanel {
    id: string;
    title?: string;
    type: TPanelType;
    content: any;
}

export interface IToolCall {
    tool: string;
    arguments: Record<string, string>;
    tool_call_id: string | null;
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

export interface IChatSessionSummary {
    id: string;
    name: string;
    user: string;
    createdAt?: string;
    updatedAt?: string;
}
