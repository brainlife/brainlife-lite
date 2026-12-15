import {
    EMessageType,
    EReactPhase,
    IClientTool,
    IMessage,
    IPanel,
    IPlanMessageContent,
    IReasoningMessageContent,
    IReasoningStep,
    ITaskStatus,
} from '@/domains/assistant/Assistant.model';
import { NAVIGATE_TOOLS } from '@/domains/assistant/useAssistant.helpers';

export interface IReplayApi {
    injectMessage: (message: IMessage) => void;
    updateMessage: (id: string, patch: Partial<IMessage>) => void;
    addPanel: (panel: IPanel) => void;
    removePanel: (id: string) => void;
    // when provided, user messages are typed into the input before landing in the chat
    setUserMessage?: (text: string) => void;
    // when provided, TASK_STATUS messages upsert into the task bar instead of the chat
    setTaskStatus?: (status: ITaskStatus) => void;
}

// Replay a downloaded session (skai-session-*.json) into the live UI: typed user
// messages, plan steps advancing call by call, reasoning steps revealed one at a
// time, agent answers streamed word by word, panels applied from the ui_* tool
// calls recorded in CLIENT_TOOL messages or reasoning action steps.
// pace scales every delay (1 = recording speed, 0 = instant, for tests).
// agentSpeed divides only the agent-side delays (plan/reasoning/streaming/holds),
// leaving user typing at natural speed — 2 = agent responds twice as fast.
// panels: the exported final panel state — preferred over the panel args recorded
// in reasoning steps, which the backend may have stringified.
export async function replaySession(
    history: IMessage[],
    api: IReplayApi,
    {
        pace = 1,
        agentSpeed = 1,
        signal,
        panels,
    }: { pace?: number; agentSpeed?: number; signal?: AbortSignal; panels?: IPanel[] } = {}
) {
    const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms * pace));
    const agentSleep = (ms: number) => sleep(ms / agentSpeed);
    const aborted = () => !!signal?.aborted;
    // panel state mirror, so ui_update_panel can merge into the last known panel
    const known: Record<string, IPanel> = {};

    const panelFromArgs = (args: Record<string, unknown>): IPanel => {
        const exported = panels?.find((p) => p.id === args.id);
        if (exported) return exported;
        let content = args.content;
        // ponytail: reasoning steps may record panel content as a Python-repr string;
        // best-effort parse, else it stays a string
        if (typeof content === 'string' && content.startsWith('{')) {
            try {
                content = JSON.parse(content.replace(/'/g, '"'));
            } catch {
                /* keep string */
            }
        }
        return { ...(args as unknown as IPanel), content };
    };

    const applyUiTool = (tool: string, args: Record<string, unknown> | null | undefined) => {
        if (!args) return;
        // ui_open_project/dataset/pipeline drive the same fixed-id ROUTE panel as the live app
        const toRoute = NAVIGATE_TOOLS[tool];
        if (toRoute) {
            const route = toRoute(args);
            if (!route) return;
            const panel: IPanel = { id: 'navigator', title: route, type: 'ROUTE', content: { route } };
            known[panel.id] = panel;
            api.addPanel(panel);
        } else if (tool === 'ui_add_panel') {
            const panel = panelFromArgs(args);
            known[panel.id] = panel;
            api.addPanel(panel);
        } else if (tool === 'ui_update_panel' && known[String(args.id)]) {
            const panel = {
                ...known[String(args.id)],
                ...(args.title !== undefined && { title: args.title as string }),
                ...(args.content !== undefined && { content: args.content }),
            };
            known[panel.id] = panel;
            api.addPanel(panel);
        } else if (tool === 'ui_remove_panel') {
            delete known[String(args.id)];
            api.removePanel(String(args.id));
        }
    };

    await sleep(1000);
    for (const message of history) {
        if (aborted()) return;
        if (message.type === EMessageType.TEXT && message.author !== 'AGENT') {
            const text = String(message.content);
            if (api.setUserMessage) {
                for (let i = 1; i <= text.length; i += 1) {
                    api.setUserMessage(text.slice(0, i));
                    await sleep(35);
                    if (aborted()) return;
                }
                await sleep(400);
                api.setUserMessage('');
            }
            api.injectMessage(message);
            // buffering pause — the loadingNextMessage spinner is visible here
            await agentSleep(1100);
        } else if (message.type === EMessageType.PLAN) {
            const { steps } = message.content as IPlanMessageContent;
            api.injectMessage({
                ...message,
                content: { steps, doneCount: 0, currentStepCalls: 0, status: steps[0]?.label, complete: false },
            });
            for (let i = 0; i < steps.length; i += 1) {
                // reveal each MCP call for this step one at a time
                for (let c = 1; c <= steps[i].calls.length; c += 1) {
                    await agentSleep(750);
                    if (aborted()) return;
                    api.updateMessage(message.id, {
                        content: { steps, doneCount: i, currentStepCalls: c, status: steps[i].label, complete: false },
                    });
                }
                await agentSleep(steps[i].calls.length === 0 ? 1500 : 850);
                if (aborted()) return;
                api.updateMessage(message.id, {
                    content: {
                        steps,
                        doneCount: i + 1,
                        currentStepCalls: 0,
                        status: steps[i + 1]?.label ?? 'Drafting response',
                        complete: false,
                    },
                });
            }
            // hold the drafting status, then complete (hides the status line)
            await agentSleep(1200);
            api.updateMessage(message.id, {
                content: { steps, doneCount: steps.length, currentStepCalls: 0, status: undefined, complete: true },
            });
        } else if (message.type === EMessageType.REASONING) {
            const { steps } = message.content as IReasoningMessageContent;
            api.injectMessage({ ...message, content: { steps: [], complete: false } });
            const revealed: IReasoningStep[] = [];
            for (const step of steps) {
                await agentSleep(500);
                if (aborted()) return;
                revealed.push(step);
                api.updateMessage(message.id, { content: { steps: [...revealed], complete: false } });
                if (step.phase === EReactPhase.ACTION && step.tool_name?.startsWith('ui_')) {
                    applyUiTool(step.tool_name, step.tool_arguments);
                }
            }
            api.updateMessage(message.id, { content: { steps, complete: true } });
        } else if (message.type === EMessageType.CLIENT_TOOL) {
            const { tool, arguments: args } = message.content as IClientTool;
            applyUiTool(tool, args);
        } else if (message.type === EMessageType.TASK_STATUS) {
            // task bar entry/update; hold first so status progressions read as time passing
            await agentSleep(1600);
            if (aborted()) return;
            api.setTaskStatus?.(message.content as ITaskStatus);
        } else if (message.type === EMessageType.TEXT) {
            // agent answer: stream word by word
            api.injectMessage({ ...message, content: '' });
            const tokens = String(message.content).split(/(\s+)/);
            let body = '';
            for (const token of tokens) {
                if (aborted()) return;
                body += token;
                api.updateMessage(message.id, { content: body });
                await agentSleep(75);
            }
            await agentSleep(1400);
        } else {
            // forms, provenance, etc. land as-is
            api.injectMessage(message);
        }
    }
}
