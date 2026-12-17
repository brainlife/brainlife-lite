import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { EMessageType, EReactPhase, IForm, IMessage, IReasoningMessageContent } from './Assistant.model';
import useAssistant from './useAssistant';

const PROJECT_ID = '64a1b2c3d4e5f60718293a4b';

const mockNavigate = vi.fn();
const mockSocketSend = vi.fn();
type SocketOptions = {
    enabled: boolean;
    onMessage: (event: { message: unknown }) => void;
    onOpen: (event: Event, controller: { sendMessage: typeof mockSocketSend }) => void;
};
let socket: SocketOptions;

const auth = { jwt: 'test-jwt', payload: { id: 'user-1', sub: 'user-1' } };
const urlWithoutSession = { sessionId: undefined, navigate: mockNavigate };

vi.mock('@/domains/instance/useWebSocket', () => ({
    default: (options: SocketOptions) => {
        socket = options;
        return { isConnected: true, sendMessage: mockSocketSend };
    },
}));

vi.mock('@/app/axios.config', () => ({
    default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const mockGet = vi.mocked(axiosInstance.get);
const mockPost = vi.mocked(axiosInstance.post);
const mockDelete = vi.mocked(axiosInstance.delete);

const session = (id: string, history: unknown[] = [], pending_jobs: unknown[] = []) => ({
    id,
    history,
    pending_jobs,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-02T00:00:00Z',
});

const agentMessage = (id: string, type: EMessageType, content: unknown, extra: object = {}) => ({
    id,
    type,
    author: 'AGENT',
    content,
    sent_at: '2026-01-01T00:00:00Z',
    ...extra,
});

const reasoningStep = (id: string, phase: EReactPhase, content = `step ${id}`) =>
    agentMessage(id, EMessageType.REASONING_STEP, { phase, content, iteration: 1 });

const clientTool = (tool: string, args: object, platform = 'brainlife') =>
    agentMessage(`call-${tool}`, EMessageType.CLIENT_TOOL, {
        platform,
        tool,
        arguments: args,
        tool_call_id: `tool-call-${tool}`,
    });

const job = (job_id: string, status: string) => ({ job_id, label: 'Job', tool_name: 'tool', kind: 'job', status });

function wrapper({ children }: { children: ReactNode }) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const deliver = (message: unknown) => act(() => socket.onMessage({ message }));

// the socket only carries traffic once a session exists
async function renderWithSession(history: unknown[] = [], pendingJobs: unknown[] = []) {
    mockGet.mockImplementation(async (url: string) => {
        if (url.endsWith('/ticket')) return { data: { ticket: 'ticket-1' } };
        if (url.endsWith('/sessions/s1')) return { data: { session: session('s1', history, pendingJobs) } };
        return { data: { sessions: [] } };
    });
    const hook = renderHook(() => useAssistant({ auth, url: urlWithoutSession }), { wrapper });
    await act(() => hook.result.current.loadSession('s1'));
    expect(hook.result.current.currentSessionId).toBe('s1');
    return hook;
}

const sentOverSocket = () => mockSocketSend.mock.calls.map(([payload]) => JSON.parse(payload).message);

beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('useAssistant session lifecycle', () => {
    it('lists sessions, normalizing timestamps', async () => {
        mockGet.mockResolvedValue({ data: { sessions: [session('s1')] } });
        const { result } = renderHook(() => useAssistant({ auth, url: urlWithoutSession }), { wrapper });
        await waitFor(() => expect(result.current.sessions).toHaveLength(1));
        expect(result.current.sessions[0]).toMatchObject({ id: 's1', updatedAt: '2026-01-02T00:00:00Z' });
    });

    it('loads a session: aggregates its history and restores pending jobs', async () => {
        const { result } = await renderWithSession(
            [reasoningStep('r1', EReactPhase.THOUGHT), agentMessage('a1', EMessageType.TEXT, 'answer')],
            [job('j1', 'pending')]
        );
        expect(result.current.messages.map((m) => m.type)).toEqual([EMessageType.REASONING, EMessageType.TEXT]);
        expect(result.current.taskStatuses).toHaveLength(1);
        expect(mockNavigate).toHaveBeenCalledWith('/skai/s1', { replace: true });
    });

    it('leaves the URL alone when embedded in another page', async () => {
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('/ticket')) return { data: { ticket: 'ticket-1' } };
            if (url.endsWith('/sessions/s1')) return { data: { session: session('s1') } };
            return { data: { sessions: [] } };
        });
        const { result } = renderHook(() => useAssistant({ auth }), { wrapper });

        await act(() => result.current.loadSession('s1'));
        await act(() => result.current.startNewChat());

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('opens the session named in the URL without rewriting the URL', async () => {
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('/ticket')) return { data: { ticket: 'ticket-1' } };
            if (url.endsWith('/sessions/s1')) return { data: { session: session('s1') } };
            return { data: { sessions: [] } };
        });
        const { result } = renderHook(() => useAssistant({ auth, url: { sessionId: 's1', navigate: mockNavigate } }), {
            wrapper,
        });

        await waitFor(() => expect(result.current.currentSessionId).toBe('s1'));
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('opens the session the URL moves to after the page loaded, as on back and forward', async () => {
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('/ticket')) return { data: { ticket: 'ticket-1' } };
            if (url.endsWith('/sessions/s2')) return { data: { session: session('s2') } };
            return { data: { sessions: [] } };
        });
        const { result, rerender } = renderHook(
            ({ sessionId }) => useAssistant({ auth, url: { sessionId, navigate: mockNavigate } }),
            { wrapper, initialProps: { sessionId: undefined as string | undefined } }
        );

        rerender({ sessionId: 's2' });

        await waitFor(() => expect(result.current.currentSessionId).toBe('s2'));
    });

    it('keeps the open session when the URL loses its session id', async () => {
        const { result, rerender } = renderHook(
            ({ sessionId }) => useAssistant({ auth, url: { sessionId, navigate: mockNavigate } }),
            { wrapper, initialProps: { sessionId: undefined as string | undefined } }
        );
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('/ticket')) return { data: { ticket: 'ticket-1' } };
            if (url.endsWith('/sessions/s1')) return { data: { session: session('s1') } };
            return { data: { sessions: [] } };
        });
        await act(() => result.current.loadSession('s1'));
        rerender({ sessionId: 's1' });

        rerender({ sessionId: undefined });

        await waitFor(() => expect(mockNavigate).toHaveBeenLastCalledWith('/skai/s1', { replace: true }));
        expect(result.current.currentSessionId).toBe('s1');
    });

    it('restores panels when reopening a session, without re-running the tool calls', async () => {
        const { result } = await renderWithSession([
            agentMessage('r1', EMessageType.REASONING_STEP, {
                phase: EReactPhase.ACTION,
                content: 'Calling ui_add_panel',
                tool_name: 'ui_add_panel',
                tool_arguments: { id: 'p1', type: 'TEXT', title: 'Targets', content: 'table' },
                iteration: 1,
            }),
        ]);
        expect(result.current.panels).toMatchObject([{ id: 'p1', title: 'Targets' }]);
        expect(mockSocketSend).not.toHaveBeenCalled();
    });

    it('does nothing when asked to open the session already open', async () => {
        const { result } = await renderWithSession([agentMessage('a1', EMessageType.TEXT, 'answer')]);
        mockGet.mockClear();

        await act(() => result.current.loadSession('s1'));

        expect(mockGet).not.toHaveBeenCalled();
        expect(result.current.messages).toHaveLength(1);
    });

    it('starts a new chat with nothing left over from the previous one', async () => {
        const { result } = await renderWithSession(
            [
                agentMessage('r1', EMessageType.REASONING_STEP, {
                    phase: EReactPhase.ACTION,
                    tool_name: 'ui_add_panel',
                    tool_arguments: { id: 'p1', type: 'TEXT', title: 'Targets', content: 'table' },
                    iteration: 1,
                }),
            ],
            [job('j1', 'pending')]
        );
        expect(result.current.messages).not.toEqual([]);
        expect(result.current.panels).not.toEqual([]);
        expect(result.current.taskStatuses).not.toEqual([]);

        await act(() => result.current.startNewChat());

        expect(result.current.messages).toEqual([]);
        expect(result.current.panels).toEqual([]);
        expect(result.current.taskStatuses).toEqual([]);
        expect(result.current.currentSessionId).toBeUndefined();
        expect(mockNavigate).toHaveBeenLastCalledWith('/skai', { replace: true });
    });

    it('creates a session lazily on the first message and flushes it once the socket opens', async () => {
        mockGet.mockImplementation(async (url: string) =>
            url.endsWith('/ticket') ? { data: { ticket: 'ticket-1' } } : { data: { sessions: [] } }
        );
        mockPost.mockResolvedValue({ data: { session: session('new') } });
        const { result } = renderHook(() => useAssistant({ auth, url: urlWithoutSession }), { wrapper });

        act(() => result.current.sendMessage(EMessageType.TEXT, 'hello'));
        expect(result.current.messages[0].content).toBe('hello');
        await waitFor(() => expect(result.current.currentSessionId).toBe('new'));
        expect(mockSocketSend).not.toHaveBeenCalled();

        act(() => socket.onOpen(new Event('open'), { sendMessage: mockSocketSend }));

        const [subscribe, capabilities, flushed] = sentOverSocket();
        expect(subscribe).toMatchObject({ type: EMessageType.SUBSCRIBE, content: 'test-jwt' });
        expect(capabilities.type).toBe(EMessageType.CLIENT_CAPABILITIES);
        expect(capabilities.content.tools.map((tool: { name: string }) => tool.name)).toContain('ui_open_project');
        expect(flushed).toMatchObject({ type: EMessageType.TEXT, content: 'hello' });
    });

    it('deleting the open session starts a new chat', async () => {
        mockDelete.mockResolvedValue({ data: {} });
        const { result } = await renderWithSession([agentMessage('a1', EMessageType.TEXT, 'answer')]);

        await act(() => result.current.deleteSession('s1'));

        expect(mockDelete.mock.calls[0][0]).toMatch(/\/sessions\/s1$/);
        expect(result.current.currentSessionId).toBeUndefined();
        expect(result.current.messages).toEqual([]);
        expect(mockNavigate).toHaveBeenLastCalledWith('/skai', { replace: true });
    });
});

describe('useAssistant socket messages', () => {
    it('groups reasoning steps, replacing a step sent again with the same id', async () => {
        const { result } = await renderWithSession();

        deliver(reasoningStep('r1', EReactPhase.THOUGHT, 'first'));
        deliver(reasoningStep('r2', EReactPhase.ACTION));
        deliver(reasoningStep('r1', EReactPhase.THOUGHT, 'revised'));

        expect(result.current.messages).toHaveLength(1);
        const content = result.current.messages[0].content as IReasoningMessageContent;
        expect(content.steps.map((step) => step.content)).toEqual(['revised', 'step r2']);
        expect(content.complete).toBe(false);
    });

    it('starts a new reasoning message after a final answer', async () => {
        const { result } = await renderWithSession();

        deliver(reasoningStep('r1', EReactPhase.FINAL_ANSWER));
        deliver(reasoningStep('r2', EReactPhase.THOUGHT));

        expect(result.current.messages).toHaveLength(2);
        expect((result.current.messages[0].content as IReasoningMessageContent).complete).toBe(true);
    });

    it('a text message completes reasoning and replaces an earlier message with its id', async () => {
        const { result } = await renderWithSession();

        deliver(reasoningStep('r1', EReactPhase.THOUGHT));
        deliver(agentMessage('a1', EMessageType.TEXT, 'draft'));
        deliver(agentMessage('a1', EMessageType.TEXT, 'final'));

        const [reasoning, ...rest] = result.current.messages;
        expect((reasoning.content as IReasoningMessageContent).complete).toBe(true);
        expect(rest.map((m: IMessage) => m.content)).toEqual(['final']);
    });

    it('renames a message on MESSAGE_DEFER', async () => {
        const { result } = await renderWithSession();

        deliver(agentMessage('a1', EMessageType.TEXT, 'answer'));
        deliver(agentMessage('d1', EMessageType.MESSAGE_DEFER, { id: 'a1', defer: 'a2' }));

        expect(result.current.messages[0].id).toBe('a2');
    });

    it('attaches provenance to the message with the same link', async () => {
        const { result } = await renderWithSession();
        const provenance = { segments: [], sources: [], cited_ids: [] };

        deliver(agentMessage('a1', EMessageType.TEXT, 'answer', { link: 'link-1' }));
        deliver(agentMessage('p1', EMessageType.PROVENANCE, provenance, { link: 'link-1' }));

        expect(result.current.messages).toHaveLength(1);
        expect(result.current.messages[0].provenance).toEqual(provenance);
    });

    it('updates a task status in place', async () => {
        const { result } = await renderWithSession();

        deliver(agentMessage('t1', EMessageType.TASK_STATUS, job('j1', 'pending')));
        deliver(agentMessage('t2', EMessageType.TASK_STATUS, job('j2', 'pending')));
        deliver(agentMessage('t3', EMessageType.TASK_STATUS, job('j1', 'completed')));

        expect(result.current.taskStatuses.map((task) => [task.job_id, task.status])).toEqual([
            ['j1', 'completed'],
            ['j2', 'pending'],
        ]);
    });
});

describe('useAssistant client tools', () => {
    it('opens a panel and acknowledges the call', async () => {
        const { result } = await renderWithSession();

        deliver(clientTool('ui_add_panel', { id: 'p1', type: 'TEXT', content: 'hello' }));

        expect(result.current.panels.map((panel) => panel.id)).toEqual(['p1']);
        await waitFor(() => expect(sentOverSocket()).toHaveLength(1));
        expect(sentOverSocket()[0]).toMatchObject({
            type: EMessageType.TOOL_CALL,
            content: { tool: 'noop', arguments: { success: 'true' }, tool_call_id: 'tool-call-ui_add_panel' },
        });
        expect(JSON.parse(mockSocketSend.mock.calls[0][0]).sessionId).toBe('s1');
    });

    it('acknowledges every panel call in a burst, in order', async () => {
        await renderWithSession();

        act(() => {
            socket.onMessage({ message: clientTool('ui_add_panel', { id: 'p1', type: 'TEXT', content: 'a' }) });
            socket.onMessage({ message: clientTool('ui_remove_panel', { id: 'p1' }) });
        });

        await waitFor(() => expect(sentOverSocket()).toHaveLength(2));
        expect(sentOverSocket().map((message) => message.content.tool_call_id)).toEqual([
            'tool-call-ui_add_panel',
            'tool-call-ui_remove_panel',
        ]);
    });

    it('tells the agent when a navigation had invalid arguments', async () => {
        const { result } = await renderWithSession();

        deliver(clientTool('ui_open_project', { projectId: 'not-an-id' }));

        expect(result.current.panels).toEqual([]);
        await waitFor(() => expect(sentOverSocket()).toHaveLength(1));
        expect(sentOverSocket()[0].content.arguments.success).toBe('false');
    });

    it('routes a valid navigation into the navigator panel', async () => {
        const { result } = await renderWithSession();

        deliver(clientTool('ui_open_project', { projectId: PROJECT_ID }));

        expect(result.current.panels[0]).toMatchObject({
            type: 'ROUTE',
            content: { route: `/projects/${PROJECT_ID}/overview` },
        });
    });

    it('asks for a DANDI token with a secret form', async () => {
        const { result } = await renderWithSession();

        deliver(clientTool('set_dandi_token', {}, 'dandi'));

        const form = result.current.messages[0];
        expect(form.type).toBe(EMessageType.FORM);
        expect((form.content as IForm).fields?.[0]).toMatchObject({ id: 'token', secret: true });
    });

    it('stores a submitted DANDI token', async () => {
        const { result } = await renderWithSession();

        act(() =>
            result.current.sendMessage(EMessageType.TOOL_CALL, {
                tool: 'set_dandi_token',
                arguments: { token: 'secret-token' },
                tool_call_id: 'tc',
            })
        );

        expect(localStorage.getItem('dandi_token')).toBe('secret-token');
    });

    it('answers a credential request from local storage', async () => {
        localStorage.setItem('dandi_token', 'stored-token');
        await renderWithSession();

        deliver(clientTool('get_client_credential', {}, 'dandi'));

        await waitFor(() => expect(sentOverSocket()).toHaveLength(1));
        expect(sentOverSocket()[0].content).toMatchObject({
            tool: 'dandi-set_token',
            arguments: { token: 'stored-token' },
        });
    });
});

describe('useAssistant requests', () => {
    it('marks a job cancelled once the server confirms', async () => {
        mockDelete.mockResolvedValue({ data: {} });
        const { result } = await renderWithSession([], [job('j1', 'pending')]);

        act(() => result.current.cancelTask('j1'));

        expect(result.current.taskStatuses[0].status).toBe('pending');
        await waitFor(() => expect(result.current.taskStatuses[0].status).toBe('cancelled'));
        expect(mockDelete.mock.calls[0][0]).toMatch(/\/sessions\/s1\/jobs\/j1$/);
    });

    it('leaves the job alone when cancelling fails', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mockDelete.mockRejectedValue(new Error('404'));
        const { result } = await renderWithSession([], [job('j1', 'pending')]);

        act(() => result.current.cancelTask('j1'));

        await waitFor(() => expect(console.error).toHaveBeenCalled());
        expect(result.current.taskStatuses[0].status).toBe('pending');
    });

    it.each(['up', 'down'] as const)('marks %s feedback immediately and posts it', async (feedback) => {
        mockPost.mockResolvedValue({ data: {} });
        const { result } = await renderWithSession([agentMessage('a1', EMessageType.TEXT, 'answer')]);

        act(() => result.current.sendFeedback('a1', feedback));

        expect(result.current.messages[0].feedback).toBe(feedback);
        await waitFor(() => expect(mockPost).toHaveBeenCalled());
        expect(mockPost.mock.calls[0][0]).toMatch(/\/sessions\/s1\/messages\/a1\/feedback$/);
        expect(mockPost.mock.calls[0][1]).toEqual({ feedback });
    });

    it('dismisses only the chosen task, without asking the server', async () => {
        const { result } = await renderWithSession([], [job('j1', 'completed'), job('j2', 'completed')]);

        act(() => result.current.dismissTaskStatus('j1'));

        expect(result.current.taskStatuses.map((task) => task.job_id)).toEqual(['j2']);
        expect(mockDelete).not.toHaveBeenCalled();
    });
});
