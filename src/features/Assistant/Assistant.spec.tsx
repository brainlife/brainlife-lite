import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import Assistant from './Assistant';
import { IAssistantContext, ReadOnlyAssistantProvider } from '@/domains/assistantChat/AssistantContext';
import {
    EInputType,
    EMessageType,
    IForm,
    IMessage,
    ITaskStatus,
    SkaiLocationState,
} from '@/domains/assistant/Assistant.model';
import { buildDandiTokenForm } from '@/domains/assistant/useAssistant.helpers';

// plotly can't load in jsdom, and the navigator panel drags in the whole app; neither is the point here
vi.mock('@/ui/Plotly', () => ({ default: () => null }));
vi.mock('@/app/NavigatorPanel', () => ({ default: () => null }));

// The integration list comes from VITE_ variables that tests don't load; give the page one app
vi.mock('@/domains/assistant/useAssistant.consts', async (importOriginal) => {
    const prefix = 'https://connects.brainlife.io/tractsexplorer/';
    return {
        ...(await importOriginal<typeof import('@/domains/assistant/useAssistant.consts')>()),
        INTEGRATIONS: [
            { id: 'tractsexplorer', title: 'TractsExplorer', prefix, startUrl: `${prefix}explorer.html?embed=1` },
        ],
    };
});

const PLACEHOLDER = 'Type your message here...';
const FORM_PLACEHOLDER = 'Answer the form above to continue...';

const textMessage = (author: string): IMessage => ({
    id: `text-${author}`,
    type: EMessageType.TEXT,
    author,
    content: 'some text',
    sentAt: new Date(),
});

const formMessage = (form: IForm, id = 'form-message'): IMessage => ({
    id,
    type: EMessageType.FORM,
    author: 'AGENT',
    content: form,
    sentAt: new Date(),
});

const nameField = { id: 'name', type: EInputType.TEXT_INPUT, label: 'Name it', placeholder: 'name...' };

beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

function setup(overrides: Partial<IAssistantContext> = {}, prompt?: Partial<SkaiLocationState>, search = '') {
    const sendMessage = vi.fn();
    const updateMessage = vi.fn();
    const client = new QueryClient();
    const page = (messages: IMessage[] = overrides.messages ?? []) => (
        // StrictMode like main.tsx: effects run twice on mount, which the prompt handover must survive
        <StrictMode>
            <QueryClientProvider client={client}>
                <SnackbarProvider>
                    <MemoryRouter initialEntries={[{ pathname: '/skai', search, state: prompt }]}>
                        <ReadOnlyAssistantProvider overrides={{ ...overrides, messages, sendMessage, updateMessage }}>
                            <Assistant />
                        </ReadOnlyAssistantProvider>
                    </MemoryRouter>
                </SnackbarProvider>
            </QueryClientProvider>
        </StrictMode>
    );
    return { sendMessage, updateMessage, page, ...render(page()) };
}

const typeMessage = (text: string) =>
    fireEvent.change(screen.getByPlaceholderText(PLACEHOLDER), { target: { value: text } });

describe('sending text', () => {
    it('sends on Enter and clears the input', () => {
        const { sendMessage } = setup();

        typeMessage('hello');
        fireEvent.keyDown(screen.getByPlaceholderText(PLACEHOLDER), { key: 'Enter' });

        expect(sendMessage.mock.calls).toEqual([[EMessageType.TEXT, 'hello']]);
        expect(screen.getByPlaceholderText(PLACEHOLDER)).toHaveValue('');
    });

    it('sends from the send button', () => {
        const { sendMessage } = setup();

        typeMessage('hello');
        fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

        expect(sendMessage.mock.calls).toEqual([[EMessageType.TEXT, 'hello']]);
    });

    it('leaves Shift+Enter for a new line', () => {
        const { sendMessage } = setup();

        typeMessage('hello');
        fireEvent.keyDown(screen.getByPlaceholderText(PLACEHOLDER), { key: 'Enter', shiftKey: true });

        expect(sendMessage).not.toHaveBeenCalled();
        expect(screen.getByPlaceholderText(PLACEHOLDER)).toHaveValue('hello');
    });

    it('does not send a blank message', () => {
        const { sendMessage } = setup();

        typeMessage('   ');
        fireEvent.keyDown(screen.getByPlaceholderText(PLACEHOLDER), { key: 'Enter' });

        expect(sendMessage).not.toHaveBeenCalled();
    });
});

describe('while a form is open', () => {
    it('holds back a draft, since the send button stays clickable', () => {
        const { sendMessage, page, rerender } = setup();

        typeMessage('draft');
        rerender(page([formMessage({ id: 'form', fields: [nameField] })]));
        expect(screen.getByPlaceholderText(FORM_PLACEHOLDER)).toBeDisabled();

        fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

        expect(sendMessage).not.toHaveBeenCalled();
        expect(screen.getByPlaceholderText(FORM_PLACEHOLDER)).toHaveValue('draft');
    });

    it('only counts a form that is the last message', () => {
        setup({ messages: [formMessage({ id: 'form', fields: [nameField] }), textMessage('user-1')] });

        expect(screen.getByPlaceholderText(PLACEHOLDER)).toBeEnabled();
        expect(screen.queryByPlaceholderText('name...')).not.toBeInTheDocument();
    });

    it('does not count a form that was already answered', () => {
        const response = { content: { reference: 'form', responses: [{ id: 'name', value: 'run' }] } };
        setup({ messages: [formMessage({ id: 'form', fields: [nameField], response })] });

        expect(screen.getByPlaceholderText(PLACEHOLDER)).toBeEnabled();
        expect(screen.queryByPlaceholderText('name...')).not.toBeInTheDocument();
    });
});

describe('answering a form', () => {
    const answer = () => {
        fireEvent.change(screen.getByPlaceholderText('name...'), { target: { value: 'run' } });
        fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    };
    const responses = [{ id: 'name', value: 'run' }];

    it('sends a form response and closes the form locally', () => {
        const form = { id: 'form', fields: [nameField], submitLabel: 'Send' };
        const { sendMessage, updateMessage } = setup({ messages: [formMessage(form)] });

        answer();

        expect(sendMessage.mock.calls).toEqual([
            [
                EMessageType.FORM_RESPONSE,
                {
                    reference: 'form',
                    responses,
                },
            ],
        ]);
        expect(updateMessage.mock.calls).toEqual([
            [
                'form-message',
                {
                    content: { ...form, response: { content: { reference: 'form', responses } } },
                },
            ],
        ]);
    });

    it('references the message when the form has no id of its own', () => {
        const { sendMessage } = setup({ messages: [formMessage({ fields: [nameField], submitLabel: 'Send' })] });

        answer();

        expect(sendMessage.mock.calls).toEqual([
            [
                EMessageType.FORM_RESPONSE,
                {
                    reference: 'form-message',
                    responses,
                },
            ],
        ]);
    });

    it('replies to a client tool form with a tool call, never a form response', () => {
        const message = buildDandiTokenForm('dandi-set_token', 'call-1');
        const { sendMessage, updateMessage } = setup({ messages: [message] });

        fireEvent.change(screen.getByPlaceholderText('Paste your DANDI API token'), { target: { value: 'secret' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save token' }));

        expect(sendMessage.mock.calls).toEqual([
            [
                EMessageType.TOOL_CALL,
                {
                    tool: 'dandi-set_token',
                    arguments: { token: 'secret' },
                    tool_call_id: 'call-1',
                },
            ],
        ]);
        expect(updateMessage).toHaveBeenCalledTimes(1);
    });
});

describe('prompt handed over by navigation', () => {
    // ids stay spent across tests, like across visits to the page
    it('sends it trimmed, once, however many times the page mounts', () => {
        const prompt = { id: 'prompt-once', prompt: '  find datasets  ' };
        const first = setup({}, prompt);
        expect(first.sendMessage.mock.calls).toEqual([[EMessageType.TEXT, 'find datasets']]);
        first.unmount();

        const second = setup({}, prompt);
        expect(second.sendMessage).not.toHaveBeenCalled();
    });

    it.each([
        ['a blank prompt', { id: 'prompt-blank', prompt: '   ' }],
        ['a prompt without an id', { prompt: 'find datasets' }],
    ])('ignores %s', (_, prompt) => {
        const { sendMessage } = setup({}, prompt);
        expect(sendMessage).not.toHaveBeenCalled();
    });
});

describe('waiting on the agent', () => {
    it.each([
        ['after a user message', [textMessage('user-1')], true],
        ['after an answered form', [formMessage({ response: { content: { reference: 'r', responses: [] } } })], true],
        ['not after an agent message', [textMessage('AGENT')], false],
        ['not while a form is open', [formMessage({ fields: [nameField] })], false],
    ])('%s', (_, messages, waiting) => {
        setup({ messages });

        expect(screen.queryAllByRole('progressbar').length > 0).toBe(waiting);
    });
});

describe('actions reached from the page', () => {
    const task = (status: ITaskStatus['status']): ITaskStatus => ({
        job_id: 'job-1',
        label: 'Tractography',
        tool_name: 'brainlife-submit',
        kind: 'job',
        status,
        check_attempts: 0,
    });

    it('cancels a running task', () => {
        const cancelTask = vi.fn();
        setup({ taskStatuses: [task('pending')], cancelTask });

        fireEvent.click(screen.getByRole('button', { name: 'Cancel Tractography' }));

        expect(cancelTask.mock.calls).toEqual([['job-1']]);
    });

    it('dismisses a finished task', () => {
        const dismissTaskStatus = vi.fn();
        setup({ taskStatuses: [task('completed')], dismissTaskStatus });

        fireEvent.click(screen.getByRole('button', { name: 'Dismiss Tractography' }));

        expect(dismissTaskStatus.mock.calls).toEqual([['job-1']]);
    });

    it('sends feedback on an agent answer, and offers none on the user message', () => {
        const sendFeedback = vi.fn();
        setup({
            currentSessionId: 'session-1',
            sendFeedback,
            messages: [textMessage('user-1'), textMessage('AGENT')],
        });

        const buttons = screen.getAllByRole('button', { name: 'Bad response' });
        expect(buttons).toHaveLength(1);
        fireEvent.click(buttons[0]);

        expect(sendFeedback.mock.calls).toEqual([['text-AGENT', 'down']]);
    });
});

describe('sharing a conversation', () => {
    const inConversation = { currentSessionId: 'session-1', messages: [textMessage('AGENT')] };
    const share = () => fireEvent.click(screen.getByRole('button', { name: 'Share conversation' }));

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each([
        ['no session', { currentSessionId: undefined, messages: [textMessage('AGENT')] }],
        ['no messages', { currentSessionId: 'session-1', messages: [] }],
    ])('asks for a conversation first with %s', async (_, conversation) => {
        const shareSession = vi.fn();
        setup({ ...conversation, shareSession });

        share();

        expect(await screen.findByText('Start a conversation to share it')).toBeInTheDocument();
        expect(shareSession).not.toHaveBeenCalled();
    });

    it('copies the link to the share page', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal('isSecureContext', true);
        vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
        setup({ ...inConversation, shareSession: async () => 'token-1' });

        share();

        expect(await screen.findByText('Share link copied to clipboard')).toBeInTheDocument();
        expect(writeText.mock.calls).toEqual([[`${window.location.origin}/skai/shared/token-1`]]);
    });

    it('shows the link where the clipboard is unavailable', async () => {
        vi.stubGlobal('isSecureContext', false);
        setup({ ...inConversation, shareSession: async () => 'token-1' });

        share();

        expect(
            await screen.findByText(`Share link: ${window.location.origin}/skai/shared/token-1`)
        ).toBeInTheDocument();
    });

    it.each([
        ['the request fails', () => Promise.reject(new Error('500'))],
        ['no token comes back', () => Promise.resolve(null)],
    ])('reports it when %s', async (_, shareSession) => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        setup({ ...inConversation, shareSession });

        share();

        expect(await screen.findByText('Could not create share link')).toBeInTheDocument();
        consoleError.mockRestore();
    });
});

describe('starting a new chat', () => {
    const newChat = () => fireEvent.click(screen.getByRole('button', { name: 'New chat' }));

    it('starts one', () => {
        const startNewChat = vi.fn().mockResolvedValue(undefined);
        setup({ startNewChat });

        newChat();

        expect(startNewChat).toHaveBeenCalledTimes(1);
    });

    it('does not submit the draft along the way', () => {
        const { sendMessage } = setup({ startNewChat: vi.fn().mockResolvedValue(undefined) });

        typeMessage('draft');
        newChat();

        expect(sendMessage).not.toHaveBeenCalled();
    });

    it('reports a failure', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        setup({ startNewChat: () => Promise.reject(new Error('500')) });

        newChat();

        expect(await screen.findByText('There was an error')).toBeInTheDocument();
        consoleError.mockRestore();
    });
});

describe('deleting a conversation', () => {
    it('reports a failure', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        setup({
            sessions: [{ id: 's1', name: 'Earlier chat', user: 'user-1' }],
            deleteSession: () => Promise.reject(new Error('500')),
        });

        fireEvent.click(screen.getByRole('button', { name: 'Conversations' }));
        fireEvent.mouseEnter(screen.getByText('Earlier chat').closest<HTMLElement>('[role="button"]')!);
        fireEvent.click(screen.getByRole('button', { name: /^Delete \(Shift/ }), { shiftKey: true });

        expect(await screen.findByText('Could not delete conversation')).toBeInTheDocument();
        consoleError.mockRestore();
    });
});

describe('page states', () => {
    it('shows only a spinner while the first load is running', () => {
        setup({ isLoading: true });

        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument();
    });

    it('keeps a loaded chat on screen during later loads', () => {
        setup({ isLoading: true, messages: [textMessage('AGENT')] });

        expect(screen.getByText('some text')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(PLACEHOLDER)).toBeInTheDocument();
    });

    it('welcomes an empty chat', () => {
        setup();
        expect(screen.getByText(/Explore/)).toBeInTheDocument();
    });

    it('opens the conversation list', () => {
        setup({ sessions: [{ id: 's1', name: 'Earlier chat', user: 'user-1' }] });
        expect(screen.queryByText('Earlier chat')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Conversations' }));

        expect(screen.getByText('Earlier chat')).toBeInTheDocument();
    });

    it('opens the conversation list when linked with ?history', () => {
        setup({ sessions: [{ id: 's1', name: 'Earlier chat', user: 'user-1' }] }, undefined, '?history');

        expect(screen.getByText('Earlier chat')).toBeInTheDocument();
    });
});

describe('resizing the chat against the panels', () => {
    const panels = [{ id: 'a', type: 'TEXT' as const, title: 'A panel', content: 'body' }];

    it('follows the pointer within its limits, and stops on release', () => {
        const rect = vi
            .spyOn(Element.prototype, 'getBoundingClientRect')
            .mockReturnValue({ left: 0, width: 1000 } as DOMRect);
        setup({ panels });
        const divider = screen.getByRole('separator', { name: 'Resize panels' });
        const chat = divider.previousElementSibling!;
        expect(chat).toHaveStyle({ width: '60%' });

        fireEvent.mouseDown(divider, { clientX: 600 });
        fireEvent.mouseMove(window, { clientX: 500 });
        expect(chat).toHaveStyle({ width: '50%' });

        fireEvent.mouseMove(window, { clientX: 990 });
        expect(chat).toHaveStyle({ width: '80%' });

        fireEvent.mouseMove(window, { clientX: 10 });
        expect(chat).toHaveStyle({ width: '20%' });

        fireEvent.mouseUp(window);
        fireEvent.mouseMove(window, { clientX: 500 });
        expect(chat).toHaveStyle({ width: '20%' });
        rect.mockRestore();
    });

    it('ignores the pointer until the divider is grabbed', () => {
        const rect = vi
            .spyOn(Element.prototype, 'getBoundingClientRect')
            .mockReturnValue({ left: 0, width: 1000 } as DOMRect);
        setup({ panels });
        const chat = screen.getByRole('separator', { name: 'Resize panels' }).previousElementSibling!;

        fireEvent.mouseMove(window, { clientX: 500 });

        expect(chat).toHaveStyle({ width: '60%' });
        rect.mockRestore();
    });
});

describe('an app opened beside the chat', () => {
    const appUrl = 'https://connects.brainlife.io/tractsexplorer/explorer.html?embed=1#tract=leftArc';
    const app = {
        id: 'app',
        type: 'APP' as const,
        title: 'TractsExplorer',
        content: { app: 'tractsexplorer', url: appUrl },
    };
    const textPanel = { id: 'a', type: 'TEXT' as const, title: 'Notes', content: 'body' };

    it('fills the panel area, with the chat as a narrower column', () => {
        setup({ panels: [textPanel, app] });

        const frame = screen.getByTitle('TractsExplorer');
        expect(frame).toHaveAttribute('src', appUrl);
        expect(frame).toBeVisible();
        const chat = screen.getByRole('separator', { name: 'Resize panels' }).previousElementSibling!;
        expect(chat).toHaveStyle({ width: '30%', minWidth: '360px', maxWidth: '560px' });
        // the other panel is a tab, not a card under the app
        expect(screen.queryByRole('button', { name: 'Close panel' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Notes' })).toBeInTheDocument();
    });

    it('shows another panel as a tab, keeping the app loaded behind it', () => {
        setup({ panels: [app, textPanel] });

        fireEvent.click(screen.getByRole('button', { name: 'Notes' }));

        expect(screen.getByText('body')).toBeInTheDocument();
        expect(screen.getByTitle('TractsExplorer')).not.toBeVisible();
    });

    it('closes the app from its header', () => {
        const removePanel = vi.fn();
        setup({ panels: [app], removePanel });

        fireEvent.click(screen.getByRole('button', { name: 'Close TractsExplorer' }));

        expect(removePanel).toHaveBeenCalledWith('app');
    });

    it('keeps the ordinary layout when no app is open', () => {
        setup({ panels: [textPanel] });

        expect(screen.queryByTitle('TractsExplorer')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Close panel' })).toBeInTheDocument();
    });
});
