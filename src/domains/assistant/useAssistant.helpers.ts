import { isMongoId } from '@/lib/mongoId';
import { v4 as uuidv4 } from 'uuid';
import {
    EInputType,
    EMessageType,
    EReactPhase,
    IClientTool,
    IProvenanceContent,
    IForm,
    IMessage,
    IPanel,
    IReasoningMessageContent,
    IReasoningStep,
    ITaskStatus,
    IToolCall,
} from './Assistant.model';
import { APP_PANEL_ID, INTEGRATIONS, NAVIGATOR_PANEL_ID, PANEL_TOOLS, PROJECT_TABS } from './useAssistant.consts';
import { resolveIntegrationUrl } from './Panel.helpers';

export function attachProvenance(messages: IMessage[], provenance: IMessage): IMessage[] {
    let i = -1;
    if (provenance.link) {
        i = messages.findIndex((m) => m.link === provenance.link);
    } else {
        return messages;
    }
    if (i < 0) return messages;
    const next = [...messages];
    next[i] = { ...next[i], provenance: provenance.content as IProvenanceContent };
    return next;
}

export function aggregateReasoningHistory(history: IMessage[]): IMessage[] {
    let result: IMessage[] = [];
    let active: IMessage | null = null;

    for (const msg of history) {
        if (msg.type === EMessageType.PROVENANCE) {
            result = attachProvenance(result, msg);
            continue;
        }
        if (msg.type === EMessageType.REASONING_STEP) {
            const raw = msg.content as IReasoningStep;
            const step: IReasoningStep = { ...raw, id: msg.id };

            if (active) {
                const content = active.content as IReasoningMessageContent;
                content.steps.push(step);
                if (step.phase === EReactPhase.FINAL_ANSWER) {
                    content.complete = true;
                    active = null;
                }
            } else {
                const content: IReasoningMessageContent = {
                    steps: [step],
                    complete: step.phase === EReactPhase.FINAL_ANSWER,
                };
                const aggregate: IMessage = {
                    id: msg.id,
                    type: EMessageType.REASONING,
                    author: msg.author,
                    sentAt: msg.sentAt,
                    content,
                };
                result.push(aggregate);
                active = content.complete ? null : aggregate;
            }
        } else {
            if (active) {
                // any non-reasoning message ends the reasoning turn
                (active.content as IReasoningMessageContent).complete = true;
                active = null;
            }
            result.push(msg);
        }
    }

    return result;
}

export function completeTrailingReasoning(messages: IMessage[]): IMessage[] {
    return [
        ...messages.map((m) => {
            if (m.type === EMessageType.REASONING) {
                const content = m.content as IReasoningMessageContent;
                return { ...m, content: { ...content, complete: true } };
            }
            return m;
        }),
    ];
}

// Live counterpart of aggregateReasoningHistory: the agent may resend a step with the same id to revise it
export function applyReasoningStep(messages: IMessage[], message: IMessage): IMessage[] {
    const raw = message.content as IReasoningStep;
    const step: IReasoningStep = { ...raw, id: message.id };
    const last = messages[messages.length - 1];
    if (last && last.type === EMessageType.REASONING) {
        const lastContent = last.content as IReasoningMessageContent;
        if (!lastContent.complete) {
            const existingIdx = lastContent.steps.findIndex((s) => s.id === step.id);
            const nextSteps =
                existingIdx >= 0
                    ? lastContent.steps.map((s, i) => (i === existingIdx ? step : s))
                    : [...lastContent.steps, step];
            const updated: IMessage = {
                ...last,
                content: {
                    steps: nextSteps,
                    complete: step.phase === EReactPhase.FINAL_ANSWER,
                } as IReasoningMessageContent,
            };
            return [...messages.slice(0, -1), updated];
        }
    }
    const aggregate: IMessage = {
        id: message.id,
        type: EMessageType.REASONING,
        author: message.author,
        sentAt: message.sentAt,
        content: {
            steps: [step],
            complete: step.phase === EReactPhase.FINAL_ANSWER,
        } as IReasoningMessageContent,
    };
    return [...messages, aggregate];
}

export function applyMessageDefer(messages: IMessage[], defer: { id: string; defer: string }): IMessage[] {
    return messages.map((m) => (m.id === defer.id ? { ...m, id: defer.defer } : m));
}

// A resent message replaces the earlier copy; any new message ends the reasoning turn
export function appendAgentMessage(messages: IMessage[], message: IMessage): IMessage[] {
    return [...completeTrailingReasoning(messages.filter((m) => m.id !== message.id)), message];
}

export function upsertTaskStatus(statuses: ITaskStatus[], status: ITaskStatus): ITaskStatus[] {
    const i = statuses.findIndex((t) => t.job_id === status.job_id);
    return i >= 0 ? statuses.map((t, j) => (j === i ? status : t)) : [...statuses, status];
}

const asText = (value: unknown) => (typeof value === 'string' ? value : undefined);

// Navigation tools drive a single fixed-id 'ROUTE' panel rendering the app inside a MemoryRouter
export const NAVIGATE_TOOLS: Record<string, (args: Record<string, unknown>) => string | null> = {
    ui_open_project: (a) =>
        isMongoId(asText(a.projectId))
            ? `/projects/${a.projectId}/${PROJECT_TABS.has(asText(a.tab) ?? '') ? a.tab : 'overview'}`
            : null,
    ui_open_dataset: (a) =>
        isMongoId(asText(a.projectId))
            ? `/projects/${a.projectId}/data${isMongoId(asText(a.datasetId)) ? `/${a.datasetId}` : ''}`
            : null,
    ui_open_pipeline: (a) => (isMongoId(asText(a.projectId)) ? `/projects/${a.projectId}/processing/pipeline` : null),
};

// ui_open_app drives a single fixed-id 'APP' panel; null when the app is unknown or the address is not its own
function buildAppPanel(args: Record<string, unknown>): IPanel | null {
    const integration = INTEGRATIONS.find((candidate) => candidate.id === args.app);
    const url = resolveIntegrationUrl(integration, args.url);
    if (!integration || !url) return null;
    return { id: APP_PANEL_ID, title: integration.title, type: 'APP', content: { app: integration.id, url } };
}

// Panels only their own tools may create or change
const FIXED_PANEL_TYPES = new Set<IPanel['type']>(['ROUTE', 'APP']);

export function isPanelTool(clientTool: IClientTool): boolean {
    return clientTool.platform === 'brainlife' && PANEL_TOOLS.has(clientTool.tool);
}

// Panel content comes through LLM tool arguments, which may stringify an object as JSON or a Python repr.
// ponytail: quote-swapping handles a simple repr only; anything else stays a string and Panel renders nothing
function parsePanelContent(type: IPanel['type'] | undefined, content: unknown): unknown {
    if (type === 'TEXT' || typeof content !== 'string' || !content.startsWith('{')) return content;
    for (const candidate of [content, content.replace(/'/g, '"')]) {
        try {
            return JSON.parse(candidate);
        } catch {
            continue;
        }
    }
    return content;
}

// update in place so repeat navigations don't reorder the panel stack
function upsertInPlace(panels: IPanel[], panel: IPanel): IPanel[] {
    return panels.some((p) => p.id === panel.id)
        ? panels.map((p) => (p.id === panel.id ? panel : p))
        : [...panels, panel];
}

export function applyPanelTool(panels: IPanel[], tool: string, args: Record<string, unknown>): IPanel[] {
    const toRoute = NAVIGATE_TOOLS[tool];
    if (toRoute) {
        const route = toRoute(args);
        if (!route) return panels; // bad args = no-op; buildPanelToolAck tells the agent
        // title = route: free orientation display in the panel Card header
        const panel: IPanel = { id: NAVIGATOR_PANEL_ID, title: route, type: 'ROUTE', content: { route } };
        return upsertInPlace(panels, panel);
    }
    switch (tool) {
        case 'ui_open_app': {
            const panel = buildAppPanel(args);
            return panel ? upsertInPlace(panels, panel) : panels; // refused = no-op; buildPanelToolAck says why
        }
        case 'ui_add_panel': {
            const panel = args as unknown as IPanel;
            if (FIXED_PANEL_TYPES.has(panel.type) || panel.id === APP_PANEL_ID) return panels;
            const added = { ...panel, content: parsePanelContent(panel.type, panel.content) };
            return [...panels.filter((p) => p.id !== panel.id), added];
        }
        case 'ui_update_panel':
            return panels.map((p) =>
                p.id === args.id && !FIXED_PANEL_TYPES.has(p.type)
                    ? {
                          ...p,
                          ...(args.title !== undefined && { title: args.title as string }),
                          ...(args.content !== undefined && { content: parsePanelContent(p.type, args.content) }),
                      }
                    : p
            );
        case 'ui_remove_panel':
            return panels.filter((p) => p.id !== args.id || p.type === 'APP');
        case 'ui_clear_panels':
            return [];
        default:
            return panels;
    }
}

// Rebuild the panel state of a conversation from its history. The server does not persist CLIENT_TOOL
// frames, so a session's panel calls survive only as the ACTION reasoning step behind each one.
export function replayPanels(history: IMessage[]): IPanel[] {
    let panels: IPanel[] = [];
    for (const msg of history) {
        if (msg.type === EMessageType.REASONING_STEP) {
            const step = msg.content as IReasoningStep;
            if (step.phase !== EReactPhase.ACTION || !step.tool_name || !PANEL_TOOLS.has(step.tool_name)) continue;
            if (step.tool_arguments) panels = applyPanelTool(panels, step.tool_name, step.tool_arguments);
        } else if (msg.type === EMessageType.CLIENT_TOOL) {
            const clientTool = msg.content as IClientTool;
            if (!isPanelTool(clientTool)) continue;
            panels = applyPanelTool(panels, clientTool.tool, clientTool.arguments ?? {});
        }
    }
    return panels;
}

function panelToolError(tool: string, args: Record<string, unknown>): string | null {
    if (tool in NAVIGATE_TOOLS && !NAVIGATE_TOOLS[tool](args))
        return 'Invalid arguments: a valid projectId is required.';
    if (tool === 'ui_open_app') return openAppError(args);
    return null;
}

// navigate tools with bad args (e.g. missing projectId) change nothing —
// tell the agent so it retries instead of narrating a panel nobody sees
export function buildPanelToolAck(clientTool: IClientTool): IToolCall {
    const args = clientTool.arguments ?? {};
    const error = panelToolError(clientTool.tool, args);
    return {
        tool: 'noop',
        arguments: error ? { success: 'false', error } : { success: 'true' },
        tool_call_id: clientTool.tool_call_id,
    };
}

function openAppError(args: Record<string, unknown>): string | null {
    const integration = INTEGRATIONS.find((candidate) => candidate.id === args.app);
    if (!integration) {
        const available = INTEGRATIONS.map((candidate) => candidate.id).join(', ') || 'none';
        return `Unknown app "${String(args.app)}". Available apps: ${available}.`;
    }
    if (resolveIntegrationUrl(integration, args.url)) return null;
    return `This address is not part of ${integration.title}. Pass a url the app's own tools returned (it starts with ${integration.prefix}), or leave url out to open its start page.`;
}

export function buildDandiTokenForm(tool: string, tool_call_id: string | null): IMessage {
    const id = uuidv4();
    const form: IForm = {
        id,
        submitLabel: 'Save token',
        clientTool: { tool, tool_call_id },
        fields: [
            {
                id: 'token',
                type: EInputType.TEXT_INPUT,
                label: 'DANDI API token',
                required: true,
                secret: true,
                placeholder: 'Paste your DANDI API token',
            },
        ],
    };
    return { id, type: EMessageType.FORM, author: 'AGENT', content: form, sentAt: new Date() };
}

export const PLATFORM_TOOLS: Record<
    string,
    Record<string, (tool_call_id: string | null) => IMessage | IToolCall | null>
> = {
    brainlife: {
        get_client_credential: () => {
            const token = localStorage.getItem('jwt');
            if (!token) return null;
            return { tool: 'brainlife-set_token', arguments: { token }, tool_call_id: null };
        },
    },
    dandi: {
        get_client_credential: (tool_call_id) => {
            const token = localStorage.getItem('dandi_token');
            if (!token) return buildDandiTokenForm('dandi-set_token', tool_call_id);
            return { tool: 'dandi-set_token', arguments: { token }, tool_call_id: null };
        },
    },
};
