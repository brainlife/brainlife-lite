export enum EMessageType {
    TEXT = 'TEXT',
    FORM = 'FORM',
    FORM_RESPONSE = 'FORM_RESPONSE',
    PROVENANCE = 'PROVENANCE',
    PLOT = 'PLOT',
    VISUALIZATION = 'VISUALIZATION',
    PLAN = 'PLAN',
    REASONING = 'REASONING',
    REASONING_STEP = 'REASONING_STEP',
    MESSAGE_DEFER = 'MESSAGE_DEFER',
    CONTEXT = 'CONTEXT',
    SUBSCRIBE = 'SUBSCRIBE',
    TASK_STATUS = 'TASK_STATUS',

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

export interface ILlmCall {
    messages: { role: string; content: unknown }[];
    tools: unknown[] | null;
    response: string | null;
    tool_calls: unknown[] | null;
    error: string | null;
    start_time: number;
    elapsed_time: number;
}

export interface IReasoningStep {
    id?: string;
    phase: EReactPhase;
    content: string;
    tool_name: string | null;
    tool_arguments: Record<string, unknown> | null;
    tool_result: Record<string, unknown> | null;
    considered_tools: { name: string; reason: string }[] | null;
    llm_calls?: ILlmCall[] | null;
    iteration: number;
    start_time: number;
    elapsed_time: number;
}

export interface IReasoningMessageContent {
    steps: IReasoningStep[];
    complete: boolean;
}

export interface ITaskStatus {
    job_id: string;
    label: string;
    tool_name: string;
    kind: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    check_attempts: number;
    error?: string | null;
}

export interface IMcpCall {
    server: string;
    tool: string;
    args?: Record<string, unknown>;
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

export interface IProvenanceSource {
    id: string;
    tool_name: string;
    tool_call_id: string;
    server: string;
    arguments: Record<string, unknown>;
    excerpt: string;
    success: boolean;
}

export interface IProvenanceSegment {
    text: string;
    evidence_ids: string[];
}

export interface IProvenanceContent {
    segments: IProvenanceSegment[];
    sources: IProvenanceSource[];
    cited_ids: string[];
}

export enum EInputType {
    TEXT = 'TEXT', // static label, not editable
    TEXT_INPUT = 'TEXT_INPUT',
    NUMERIC_INPUT = 'NUMERIC_INPUT',
    BOOLEAN_INPUT = 'BOOLEAN_INPUT',
    ENUM_INPUT = 'ENUM_INPUT',
    PLATFORM_SELECT = 'PLATFORM_SELECT',
    TOOL_SELECT = 'TOOL_SELECT',
}

export type TFormValue = string | number | boolean | null;

export interface IFormInputProperties {
    id: string;
    type: EInputType;
    label: string;
    required?: boolean;
    disabled?: boolean;
    defaultValue?: TFormValue;
    placeholder?: string;
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    options?: { id: string; option: string }[];
    multiple?: boolean;
    // masks the input (password field) and hides the value in the answered bubble
    secret?: boolean;
}

export interface IFormResponse {
    id: string;
    value: TFormValue;
}

export interface IFormResponses {
    reference: string; // id of the FORM message
    responses: IFormResponse[];
}

export interface IForm {
    id?: string;
    fields?: IFormInputProperties[];
    submitLabel?: string;
    // folded-in FORM_RESPONSE (server-side on GET /sessions/{id}, locally on submit)
    response?: { content: IFormResponses };
    // set on client-injected forms: submit replies with a TOOL_CALL instead of a FORM_RESPONSE
    clientTool?: { tool: string; tool_call_id: string | null };
}

export interface IMessage {
    id: string;
    type: EMessageType;
    author: string | 'AGENT';
    content: unknown;
    sentAt: Date;
    provenance?: IProvenanceContent;
    // uuid matching the target message's provenance field
    link?: string;
    feedback?: 'up' | 'down' | null;
}

export interface IClientTool {
    platform: string;
    tool: string;
    tool_call_id: string | null;
    arguments?: Record<string, unknown>;
}

export type TPanelType = 'PLOT' | 'VISUALIZATION' | 'TEXT' | 'REASONING' | 'ROUTE' | 'APP';

export interface IPanel {
    id: string;
    title?: string;
    type: TPanelType;
    content: unknown;
}

export interface IToolCall {
    tool: string;
    arguments: Record<string, string>;
    tool_call_id: string | null;
}

export interface IContextObject {
    hash: string;
    object: unknown;
}

export type ISessionContext = {
    token: string;
};

export type TPlotMessageContent = {
    type: 'LINE' | 'BAR';
    title?: string;
    xLabel?: string;
    yLabel?: string;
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
    // jobs still linked to the session (superset of ITaskStatus on the wire)
    pending_jobs?: ITaskStatus[];
    createdAt?: string;
    updatedAt?: string;
}

export interface IChatSessionSummary {
    id: string;
    name: string;
    user: string;
    createdAt?: string;
    updatedAt?: string;
}

export type SkaiLocationState = {
    id: string;
    prompt: string;
};
