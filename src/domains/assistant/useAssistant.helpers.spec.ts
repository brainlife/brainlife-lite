import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    EMessageType,
    EReactPhase,
    IClientTool,
    IForm,
    IMessage,
    IReasoningMessageContent,
    ITaskStatus,
} from './Assistant.model';
import {
    aggregateReasoningHistory,
    appendAgentMessage,
    applyMessageDefer,
    applyPanelTool,
    applyReasoningStep,
    attachProvenance,
    buildDandiTokenForm,
    buildPanelToolAck,
    completeTrailingReasoning,
    isPanelTool,
    NAVIGATE_TOOLS,
    PLATFORM_TOOLS,
    replayPanels,
    upsertTaskStatus,
} from './useAssistant.helpers';

// The integration list comes from VITE_ variables that tests don't load; give the helpers one app
vi.mock('./useAssistant.consts', async (importOriginal) => {
    const prefix = 'https://connects.brainlife.io/tractsexplorer/';
    return {
        ...(await importOriginal<typeof import('./useAssistant.consts')>()),
        INTEGRATIONS: [
            { id: 'tractsexplorer', title: 'TractsExplorer', prefix, startUrl: `${prefix}explorer.html?embed=1` },
        ],
    };
});

const P = '64a1b2c3d4e5f60718293a4b';
const D = '64a1b2c3d4e5f60718293a4c';

const clientTool = (tool: string, args: Record<string, unknown>): IMessage => ({
    id: tool,
    type: EMessageType.CLIENT_TOOL,
    author: 'AGENT',
    content: { platform: 'brainlife', tool, arguments: args, tool_call_id: tool },
    sentAt: new Date(),
});

describe('NAVIGATE_TOOLS', () => {
    it('opens a project at the overview tab by default', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: P })).toBe(`/projects/${P}/overview`);
    });

    it('opens a project at a requested tab', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: P, tab: 'data' })).toBe(`/projects/${P}/data`);
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: P, tab: 'processing/processes' })).toBe(
            `/projects/${P}/processing/processes`
        );
    });

    it('falls back to overview for unknown or excluded tabs', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: P, tab: 'nope' })).toBe(`/projects/${P}/overview`);
        // 'analysis'/'publications' are deliberately not navigable (Chakra global CSS leak)
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: P, tab: 'analysis' })).toBe(`/projects/${P}/overview`);
    });

    it('opens the data browser for datasets', () => {
        expect(NAVIGATE_TOOLS.ui_open_dataset({ projectId: P })).toBe(`/projects/${P}/data`);
        expect(NAVIGATE_TOOLS.ui_open_dataset({ projectId: P, datasetId: D })).toBe(`/projects/${P}/data/${D}`);
    });

    it('opens the pipeline builder', () => {
        expect(NAVIGATE_TOOLS.ui_open_pipeline({ projectId: P })).toBe(`/projects/${P}/processing/pipeline`);
    });

    it('returns null without a projectId', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({})).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_dataset({})).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_pipeline({})).toBeNull();
    });

    it('rejects non-ObjectId IDs (route injection guard)', () => {
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: 'p1' })).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_project({ projectId: '../../admin' })).toBeNull();
        expect(NAVIGATE_TOOLS.ui_open_pipeline({ projectId: `${P}x` })).toBeNull();
        // bad datasetId degrades to the data browser instead of a broken route
        expect(NAVIGATE_TOOLS.ui_open_dataset({ projectId: P, datasetId: 'd1' })).toBe(`/projects/${P}/data`);
    });
});

describe('replayPanels route guard', () => {
    it('opens a ROUTE panel through a navigation tool', () => {
        const panels = replayPanels([clientTool('ui_open_project', { projectId: P })]);
        expect(panels[0].content).toEqual({ route: `/projects/${P}/overview` });
    });

    it('ignores ROUTE panels added directly', () => {
        const panels = replayPanels([
            clientTool('ui_add_panel', { id: 'x', type: 'ROUTE', content: { route: '/admin' } }),
        ]);
        expect(panels).toEqual([]);
    });

    it('does not let ui_update_panel change a ROUTE panel', () => {
        const panels = replayPanels([
            clientTool('ui_open_project', { projectId: P }),
            clientTool('ui_update_panel', { id: 'navigator', content: { route: '/admin' } }),
        ]);
        expect(panels[0].content).toEqual({ route: `/projects/${P}/overview` });
    });

    it('still updates other panels', () => {
        const panels = replayPanels([
            clientTool('ui_add_panel', { id: 'x', type: 'TEXT', content: 'before' }),
            clientTool('ui_update_panel', { id: 'x', content: 'after' }),
        ]);
        expect(panels[0].content).toBe('after');
    });

    it('ignores tools from other platforms and non-tool messages', () => {
        const otherPlatform = clientTool('ui_add_panel', { id: 'x', type: 'TEXT' });
        (otherPlatform.content as IClientTool).platform = 'dandi';
        const text: IMessage = { id: 't', type: EMessageType.TEXT, author: 'AGENT', content: 'hi', sentAt: new Date() };
        expect(replayPanels([otherPlatform, text])).toEqual([]);
    });
});

const message = (id: string, type: EMessageType, content: unknown = '', extra: Partial<IMessage> = {}): IMessage => ({
    id,
    type,
    author: 'AGENT',
    content,
    sentAt: new Date(0),
    ...extra,
});
const step = (id: string, phase = EReactPhase.THOUGHT, content = id) =>
    message(id, EMessageType.REASONING_STEP, { phase, content, iteration: 1 });
const reasoning = (result: IMessage) => result.content as IReasoningMessageContent;

describe('replayPanels from reasoning steps', () => {
    // CLIENT_TOOL is ephemeral on the server: persisted history only has the ACTION step behind it
    const action = (tool_name: string, tool_arguments: object | null, phase = EReactPhase.ACTION) =>
        message(`${tool_name}-${phase}`, EMessageType.REASONING_STEP, { phase, tool_name, tool_arguments });

    it('rebuilds panels from ui_* action steps', () => {
        const panels = replayPanels([action('ui_add_panel', { id: 'a', type: 'TEXT', title: 'A', content: 'body' })]);
        expect(panels).toEqual([{ id: 'a', type: 'TEXT', title: 'A', content: 'body' }]);
    });

    it('applies the steps in order', () => {
        const history = [
            message('1', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                tool_name: 'ui_add_panel',
                tool_arguments: { id: 'a', type: 'TEXT', content: 'first' },
            }),
            message('2', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                tool_name: 'ui_add_panel',
                tool_arguments: { id: 'b', type: 'TEXT', content: 'other' },
            }),
            message('3', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                tool_name: 'ui_update_panel',
                tool_arguments: { id: 'a', content: 'second' },
            }),
            message('4', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                tool_name: 'ui_remove_panel',
                tool_arguments: { id: 'b' },
            }),
        ];
        expect(replayPanels(history)).toMatchObject([{ id: 'a', content: 'second' }]);
    });

    it('opens the navigator panel from a navigation step, still validating its id', () => {
        expect(replayPanels([action('ui_open_project', { projectId: P })])[0].content).toEqual({
            route: `/projects/${P}/overview`,
        });
        expect(replayPanels([action('ui_open_project', { projectId: '../../admin' })])).toEqual([]);
    });

    it('ignores the observation step, which repeats the tool name with no arguments', () => {
        const added = action('ui_add_panel', { id: 'a', type: 'TEXT', content: 'body' });
        const observed = action('ui_add_panel', null, EReactPhase.OBSERVATION);
        expect(replayPanels([added, observed]).map((p) => p.id)).toEqual(['a']);
    });

    it('ignores an observation step even if it carries arguments', () => {
        const observed = action('ui_add_panel', { id: 'a', type: 'TEXT', content: 'body' }, EReactPhase.OBSERVATION);
        expect(replayPanels([observed])).toEqual([]);
    });

    it('ignores other tools and steps without arguments', () => {
        expect(replayPanels([action('brainlife-search', { id: 'a' }), action('ui_add_panel', null)])).toEqual([]);
    });
});

describe('panel content from tool arguments', () => {
    const add = (type: string, content: unknown) => applyPanelTool([], 'ui_add_panel', { id: 'a', type, content })[0];
    const plot = { type: 'BAR', data: [{ x: 'a', y: 1 }] };

    it('leaves objects alone', () => {
        expect(add('PLOT', plot).content).toEqual(plot);
    });

    it('parses stringified JSON', () => {
        expect(add('PLOT', JSON.stringify(plot)).content).toEqual(plot);
    });

    it('parses a Python-style repr', () => {
        expect(add('VISUALIZATION', "{'url': 'https://example.com'}").content).toEqual({ url: 'https://example.com' });
    });

    it('keeps text exactly as written, even when it looks like JSON', () => {
        expect(add('TEXT', '{"a": 1}').content).toBe('{"a": 1}');
    });

    it('keeps content it cannot parse', () => {
        expect(add('PLOT', '{not json').content).toBe('{not json');
    });

    it('parses updates using the type of the existing panel', () => {
        const panels = [add('PLOT', plot)];
        const [updated] = applyPanelTool(panels, 'ui_update_panel', { id: 'a', content: JSON.stringify(plot) });
        expect(updated.content).toEqual(plot);
    });
});

describe('attachProvenance', () => {
    const provenance = (link?: string) => message('p', EMessageType.PROVENANCE, { sources: [] }, { link });
    const linked = message('a', EMessageType.TEXT, 'answer', { link: 'l1' });

    it('attaches to the message with the same link, without mutating it', () => {
        const [result] = attachProvenance([linked], provenance('l1'));
        expect(result.provenance).toEqual({ sources: [] });
        expect(linked.provenance).toBeUndefined();
    });

    it('returns the same list when nothing matches', () => {
        const messages = [linked];
        expect(attachProvenance(messages, provenance('other'))).toBe(messages);
        expect(attachProvenance(messages, provenance())).toBe(messages);
    });
});

describe('aggregateReasoningHistory', () => {
    it('groups consecutive steps into one message, keeping each step id', () => {
        const [result, ...rest] = aggregateReasoningHistory([step('a'), step('b')]);
        expect(rest).toEqual([]);
        expect(result.type).toBe(EMessageType.REASONING);
        expect(result.id).toBe('a');
        expect(reasoning(result).steps.map((s) => s.id)).toEqual(['a', 'b']);
        expect(reasoning(result).complete).toBe(false);
    });

    it('completes the group on a final answer and starts a new one after it', () => {
        const result = aggregateReasoningHistory([step('a'), step('b', EReactPhase.FINAL_ANSWER), step('c')]);
        expect(result).toHaveLength(2);
        expect(reasoning(result[0]).complete).toBe(true);
        expect(reasoning(result[1]).steps.map((s) => s.id)).toEqual(['c']);
    });

    it('handles a final answer as the very first step', () => {
        const result = aggregateReasoningHistory([step('a', EReactPhase.FINAL_ANSWER), step('b')]);
        expect(result).toHaveLength(2);
        expect(reasoning(result[0]).complete).toBe(true);
    });

    it('completes the group on any other message', () => {
        const text = message('t', EMessageType.TEXT, 'answer');
        const result = aggregateReasoningHistory([step('a'), text, step('b')]);
        expect(result.map((m) => m.type)).toEqual([EMessageType.REASONING, EMessageType.TEXT, EMessageType.REASONING]);
        expect(reasoning(result[0]).complete).toBe(true);
        expect(reasoning(result[2]).complete).toBe(false);
    });

    it('folds provenance into its message instead of listing it', () => {
        const text = message('t', EMessageType.TEXT, 'answer', { link: 'l1' });
        const provenance = message('p', EMessageType.PROVENANCE, { sources: [] }, { link: 'l1' });
        const result = aggregateReasoningHistory([text, provenance]);
        expect(result).toHaveLength(1);
        expect(result[0].provenance).toEqual({ sources: [] });
    });

    it('does not let provenance end a reasoning turn', () => {
        const provenance = message('p', EMessageType.PROVENANCE, {}, { link: 'none' });
        const result = aggregateReasoningHistory([step('a'), provenance, step('b')]);
        expect(result).toHaveLength(1);
        expect(reasoning(result[0]).steps).toHaveLength(2);
    });

    it('leaves the history it was given untouched', () => {
        const history = [step('a'), step('b')];
        const snapshot = JSON.stringify(history);
        aggregateReasoningHistory(history);
        expect(JSON.stringify(history)).toBe(snapshot);
    });
});

describe('completeTrailingReasoning', () => {
    it('completes reasoning messages and leaves the rest alone', () => {
        const open = message('r', EMessageType.REASONING, { steps: [], complete: false });
        const text = message('t', EMessageType.TEXT);
        const [completed, untouched] = completeTrailingReasoning([open, text]);
        expect(reasoning(completed).complete).toBe(true);
        expect(reasoning(open).complete).toBe(false);
        expect(untouched).toBe(text);
    });
});

describe('applyReasoningStep', () => {
    it('starts a reasoning message after anything else', () => {
        const text = message('t', EMessageType.TEXT);
        const result = applyReasoningStep([text], step('a'));
        expect(result).toHaveLength(2);
        expect(result[1]).toMatchObject({ id: 'a', type: EMessageType.REASONING });
    });

    it('appends to an open reasoning message', () => {
        const result = applyReasoningStep(applyReasoningStep([], step('a')), step('b'));
        expect(result).toHaveLength(1);
        expect(reasoning(result[0]).steps.map((s) => s.id)).toEqual(['a', 'b']);
    });

    it('replaces a step resent with the same id, in place', () => {
        let result = applyReasoningStep([], step('a', EReactPhase.THOUGHT, 'first'));
        result = applyReasoningStep(result, step('b'));
        result = applyReasoningStep(result, step('a', EReactPhase.THOUGHT, 'revised'));
        expect(reasoning(result[0]).steps.map((s) => s.content)).toEqual(['revised', 'b']);
    });

    it('completes on a final answer and starts fresh after it', () => {
        let result = applyReasoningStep([], step('a', EReactPhase.FINAL_ANSWER));
        expect(reasoning(result[0]).complete).toBe(true);
        result = applyReasoningStep(result, step('b'));
        expect(result).toHaveLength(2);
    });
});

describe('applyMessageDefer', () => {
    it('renames only the matching message', () => {
        const messages = [message('a', EMessageType.TEXT), message('b', EMessageType.TEXT)];
        const result = applyMessageDefer(messages, { id: 'a', defer: 'z' });
        expect(result.map((m) => m.id)).toEqual(['z', 'b']);
    });
});

describe('appendAgentMessage', () => {
    it('replaces an earlier copy and moves it to the end', () => {
        const messages = [message('a', EMessageType.TEXT, 'draft'), message('b', EMessageType.TEXT)];
        const result = appendAgentMessage(messages, message('a', EMessageType.TEXT, 'final'));
        expect(result.map((m) => [m.id, m.content])).toEqual([
            ['b', ''],
            ['a', 'final'],
        ]);
    });

    it('ends an open reasoning turn', () => {
        const open = message('r', EMessageType.REASONING, { steps: [], complete: false });
        const [completed] = appendAgentMessage([open], message('a', EMessageType.TEXT));
        expect(reasoning(completed).complete).toBe(true);
    });
});

describe('upsertTaskStatus', () => {
    const task = (job_id: string, status: ITaskStatus['status']) => ({ job_id, status }) as ITaskStatus;

    it('adds a new job at the end', () => {
        expect(upsertTaskStatus([task('a', 'pending')], task('b', 'pending')).map((t) => t.job_id)).toEqual(['a', 'b']);
    });

    it('updates a known job in place', () => {
        const result = upsertTaskStatus([task('a', 'pending'), task('b', 'pending')], task('a', 'failed'));
        expect(result.map((t) => [t.job_id, t.status])).toEqual([
            ['a', 'failed'],
            ['b', 'pending'],
        ]);
    });
});

describe('isPanelTool', () => {
    const tool = (name: string, platform: string) => ({ tool: name, platform }) as IClientTool;

    it('accepts brainlife panel tools only', () => {
        expect(isPanelTool(tool('ui_add_panel', 'brainlife'))).toBe(true);
        expect(isPanelTool(tool('ui_add_panel', 'dandi'))).toBe(false);
        expect(isPanelTool(tool('get_client_credential', 'brainlife'))).toBe(false);
    });
});

describe('applyPanelTool', () => {
    const textPanel = (id: string, content = '') => ({ id, type: 'TEXT' as const, content });

    it('replaces a panel added again with the same id', () => {
        const panels = applyPanelTool([textPanel('a', 'old'), textPanel('b')], 'ui_add_panel', textPanel('a', 'new'));
        expect(panels.map((p) => [p.id, p.content])).toEqual([
            ['b', ''],
            ['a', 'new'],
        ]);
    });

    it('updates only the fields it was given', () => {
        const [panel] = applyPanelTool([{ ...textPanel('a', 'body'), title: 'old' }], 'ui_update_panel', {
            id: 'a',
            title: 'new',
        });
        expect(panel).toMatchObject({ title: 'new', content: 'body' });
    });

    it('removes one panel, or all of them', () => {
        const panels = [textPanel('a'), textPanel('b')];
        expect(applyPanelTool(panels, 'ui_remove_panel', { id: 'a' }).map((p) => p.id)).toEqual(['b']);
        expect(applyPanelTool(panels, 'ui_clear_panels', {})).toEqual([]);
    });

    it('reuses the navigator panel, keeping its place', () => {
        let panels = applyPanelTool([], 'ui_open_project', { projectId: P });
        panels = applyPanelTool(panels, 'ui_add_panel', textPanel('a'));
        panels = applyPanelTool(panels, 'ui_open_pipeline', { projectId: P });
        expect(panels.map((p) => p.id)).toEqual(['navigator', 'a']);
        expect(panels[0].content).toEqual({ route: `/projects/${P}/processing/pipeline` });
    });

    it('leaves panels alone for a failed navigation or an unknown tool', () => {
        const panels = [textPanel('a')];
        expect(applyPanelTool(panels, 'ui_open_project', { projectId: 'nope' })).toBe(panels);
        expect(applyPanelTool(panels, 'ui_unknown', {})).toBe(panels);
    });
});

describe('buildPanelToolAck', () => {
    const ack = (tool: string, args: object) =>
        buildPanelToolAck({ platform: 'brainlife', tool, arguments: args, tool_call_id: 'call' } as IClientTool);

    it('reports success with the call id', () => {
        expect(ack('ui_clear_panels', {})).toEqual({
            tool: 'noop',
            arguments: { success: 'true' },
            tool_call_id: 'call',
        });
    });

    it('reports a failed navigation so the agent can retry', () => {
        expect(ack('ui_open_project', { projectId: 'nope' }).arguments.success).toBe('false');
        expect(ack('ui_open_project', { projectId: P }).arguments.success).toBe('true');
    });
});

describe('buildDandiTokenForm', () => {
    it('asks for the token through a required, masked field', () => {
        const form = buildDandiTokenForm('set_dandi_token', 'call').content as IForm;
        expect(form.clientTool).toEqual({ tool: 'set_dandi_token', tool_call_id: 'call' });
        expect(form.fields?.[0]).toMatchObject({ id: 'token', required: true, secret: true });
    });
});

describe('PLATFORM_TOOLS', () => {
    beforeEach(() => localStorage.clear());

    it('sends the stored brainlife token, or nothing without one', () => {
        expect(PLATFORM_TOOLS.brainlife.get_client_credential('call')).toBeNull();
        localStorage.setItem('jwt', 'stored');
        expect(PLATFORM_TOOLS.brainlife.get_client_credential('call')).toMatchObject({
            tool: 'brainlife-set_token',
            arguments: { token: 'stored' },
        });
    });

    it('sends the stored DANDI token, or asks for one', () => {
        const form = PLATFORM_TOOLS.dandi.get_client_credential('call') as IMessage;
        expect(form.type).toBe(EMessageType.FORM);
        expect((form.content as IForm).clientTool?.tool_call_id).toBe('call');

        localStorage.setItem('dandi_token', 'stored');
        expect(PLATFORM_TOOLS.dandi.get_client_credential('call')).toMatchObject({
            tool: 'dandi-set_token',
            arguments: { token: 'stored' },
        });
    });
});

describe('ui_open_app', () => {
    const prefix = 'https://connects.brainlife.io/tractsexplorer/';
    const view = `${prefix}explorer.html?embed=1#thr=thr-15&tab=tract&tract=leftArc`;
    const textPanel = { id: 'a', type: 'TEXT' as const, content: 'body' };

    it('opens the app at its start page', () => {
        expect(applyPanelTool([], 'ui_open_app', { app: 'tractsexplorer' })).toEqual([
            {
                id: 'app',
                type: 'APP',
                title: 'TractsExplorer',
                content: { app: 'tractsexplorer', url: `${prefix}explorer.html?embed=1` },
            },
        ]);
    });

    it('moves the open app in place instead of adding a second one', () => {
        let panels = applyPanelTool([], 'ui_open_app', { app: 'tractsexplorer' });
        panels = applyPanelTool(panels, 'ui_add_panel', textPanel);
        panels = applyPanelTool(panels, 'ui_open_app', { app: 'tractsexplorer', url: view });
        expect(panels.map((p) => p.id)).toEqual(['app', 'a']);
        expect(panels[0].content).toEqual({ app: 'tractsexplorer', url: view });
    });

    it('changes nothing for an unknown app or an address outside the app', () => {
        const panels = [textPanel];
        expect(applyPanelTool(panels, 'ui_open_app', { app: 'neuroglancer' })).toBe(panels);
        expect(
            applyPanelTool(panels, 'ui_open_app', {
                app: 'tractsexplorer',
                url: 'https://tractsexplorer.neurodata.io/',
            })
        ).toBe(panels);
    });

    it('cannot be created, changed or removed through the ordinary panel tools', () => {
        const open = applyPanelTool([], 'ui_open_app', { app: 'tractsexplorer' });
        expect(applyPanelTool([], 'ui_add_panel', { id: 'x', type: 'APP', content: { url: view } })).toEqual([]);
        expect(applyPanelTool(open, 'ui_add_panel', { id: 'app', type: 'TEXT', content: 'gone' })).toEqual(open);
        expect(applyPanelTool(open, 'ui_update_panel', { id: 'app', content: { url: 'https://evil.com/' } })).toEqual(
            open
        );
        expect(applyPanelTool(open, 'ui_remove_panel', { id: 'app' })).toEqual(open);
    });

    it('is closed by ui_clear_panels like every other panel', () => {
        expect(
            applyPanelTool(applyPanelTool([], 'ui_open_app', { app: 'tractsexplorer' }), 'ui_clear_panels', {})
        ).toEqual([]);
    });

    it('comes back when a conversation is replayed, from a client tool or a reasoning step', () => {
        const fromClientTool = replayPanels([clientTool('ui_open_app', { app: 'tractsexplorer', url: view })]);
        const fromStep = replayPanels([
            message('s', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                iteration: 1,
                content: '',
                tool_name: 'ui_open_app',
                tool_arguments: { app: 'tractsexplorer', url: view },
            }),
        ]);
        expect(fromClientTool[0].content).toEqual({ app: 'tractsexplorer', url: view });
        expect(fromStep).toEqual(fromClientTool);
    });

    it('tells the agent why an app did not open', () => {
        const ack = (args: Record<string, unknown>) =>
            buildPanelToolAck({ platform: 'brainlife', tool: 'ui_open_app', arguments: args, tool_call_id: 'c' });
        expect(ack({ app: 'tractsexplorer', url: view }).arguments).toEqual({ success: 'true' });
        expect(ack({ app: 'neuroglancer' }).arguments).toEqual({
            success: 'false',
            error: 'Unknown app "neuroglancer". Available apps: tractsexplorer.',
        });
        expect(ack({ app: 'tractsexplorer', url: 'https://tractsexplorer.neurodata.io/' }).arguments).toEqual({
            success: 'false',
            error: `This address is not part of TractsExplorer. Pass a url the app's own tools returned (it starts with ${prefix}), or leave url out to open its start page.`,
        });
    });
});
