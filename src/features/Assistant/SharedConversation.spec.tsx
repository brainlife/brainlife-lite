import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { EMessageType, EReactPhase } from '@/domains/assistant/Assistant.model';
import { assistantQueries } from '@/domains/assistant/assistantQueries';
import { normalizeSession } from '@/domains/assistant/normalize';
import SharedConversation from './SharedConversation';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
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

const mockGet = vi.mocked(axiosInstance.get);

const message = (id: string, type: EMessageType, content: unknown, author = 'AGENT') => ({
    id,
    type,
    author,
    content,
    sent_at: '2026-01-01T00:00:00Z',
});

const reasoningStep = (id: string, phase: EReactPhase, extra: object = {}) =>
    message(id, EMessageType.REASONING_STEP, { phase, content: `step ${id}`, iteration: 1, ...extra });

// the server keeps a panel call only as the ACTION step behind it, see replayPanels
const panelStep = (id: string, panel: object) =>
    reasoningStep(id, EReactPhase.ACTION, { tool_name: 'ui_add_panel', tool_arguments: panel });

const textPanel = { id: 'targets', type: 'TEXT', title: 'Protein targets', content: 'AChE and BChE' };
const answer = message('answer', EMessageType.TEXT, 'Donepezil inhibits acetylcholinesterase.');

const renderPage = (queryClient = new QueryClient()) =>
    render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={['/skai/shared/abc']}>
                <Routes>
                    <Route path="/skai/shared/:shareToken" element={<SharedConversation />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );

function renderShared(history: unknown[], name?: string) {
    mockGet.mockImplementation(async (url: string) => {
        if (url.includes('/shared/')) return { data: { session: { id: 's1', name, user: 'user-1', history } } };
        return { data: { profiles: [{ sub: 1, fullname: 'Sam Rivera' }] } };
    });
    return renderPage();
}

beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

describe('SharedConversation', () => {
    it('says what was shared, by whom, and that it is read only', async () => {
        renderShared([answer], 'Donepezil targets');

        expect(await screen.findByText('Donepezil targets')).toBeInTheDocument();
        expect(await screen.findByText('Shared by Sam Rivera • Read only')).toBeInTheDocument();
        expect(mockGet.mock.calls[0][0]).toMatch(/\/shared\/abc$/);
    });

    it('explains a link that no longer works', async () => {
        mockGet.mockRejectedValue(new Error('not found'));
        renderPage();

        expect(await screen.findByText(/could not be found or is no longer available/)).toBeInTheDocument();
    });

    it('says when a conversation is empty', async () => {
        renderShared([]);

        expect(await screen.findByText('No messages in this conversation')).toBeInTheDocument();
    });

    it('does not offer feedback, which needs a session of your own', async () => {
        renderShared([answer]);

        expect(await screen.findByText(/Donepezil inhibits/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Good response' })).not.toBeInTheDocument();
    });
});

describe('SharedConversation history', () => {
    it('groups stored reasoning steps into one trace', async () => {
        renderShared([reasoningStep('a', EReactPhase.THOUGHT), reasoningStep('b', EReactPhase.THOUGHT), answer]);

        expect(await screen.findByText(/Reasoning · 2 steps/)).toBeInTheDocument();
    });

    it('rebuilds panels from the stored reasoning steps', async () => {
        renderShared([panelStep('a', textPanel), answer]);

        expect(await screen.findByText('Protein targets')).toBeInTheDocument();
        expect(screen.getByText('AChE and BChE')).toBeInTheDocument();
    });

    it('shows panels on the first render when the conversation is already cached', () => {
        const queryClient = new QueryClient();
        const session = { id: 's1', user: 'user-1', history: [panelStep('a', textPanel), answer] };
        queryClient.setQueryData(assistantQueries.shared('abc').queryKey, normalizeSession(session));
        mockGet.mockResolvedValue({ data: { profiles: [] } });
        renderPage(queryClient);

        expect(screen.getByText('Protein targets')).toBeInTheDocument();
    });

    it('applies later panel calls on top of earlier ones', async () => {
        const removal = reasoningStep('c', EReactPhase.ACTION, {
            tool_name: 'ui_remove_panel',
            tool_arguments: { id: 'targets' },
        });
        renderShared([
            panelStep('a', textPanel),
            panelStep('b', { ...textPanel, id: 'other', title: 'Kept' }),
            removal,
        ]);

        expect(await screen.findByText('Kept')).toBeInTheDocument();
        expect(screen.queryByText('Protein targets')).not.toBeInTheDocument();
    });

    it('never embeds an unsafe url from a stored panel on this public page', async () => {
        const unsafe = { id: 'viz', type: 'VISUALIZATION', title: 'Viz', content: { url: 'javascript:alert(1)' } };
        const { container } = renderShared([panelStep('a', unsafe), answer]);

        expect(await screen.findByText('Viz')).toBeInTheDocument();
        expect(container.querySelector('iframe')).toBeNull();
    });
});

describe('SharedConversation panels', () => {
    it('lets a viewer close a panel', async () => {
        renderShared([panelStep('a', textPanel), answer]);
        await screen.findByText('Protein targets');

        fireEvent.click(screen.getByRole('button', { name: 'Close panel' }));

        expect(screen.queryByText('Protein targets')).not.toBeInTheDocument();
    });

    it('opens the details of a reasoning trace in a panel', async () => {
        renderShared([reasoningStep('a', EReactPhase.THOUGHT), answer]);

        fireEvent.click(await screen.findByRole('button', { name: 'Open details' }));

        expect(screen.getByText('Reasoning details')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'View details' })).toBeInTheDocument();
    });
});

describe('a shared conversation with an app open', () => {
    it('replays the app beside the chat, with the other panels as tabs', async () => {
        const appUrl = 'https://connects.brainlife.io/tractsexplorer/explorer.html?embed=1#tract=leftArc';
        renderShared([
            panelStep('p1', textPanel),
            reasoningStep('p2', EReactPhase.ACTION, {
                tool_name: 'ui_open_app',
                tool_arguments: { app: 'tractsexplorer', url: appUrl },
            }),
            answer,
        ]);

        const frame = await screen.findByTitle('TractsExplorer');
        expect(frame).toHaveAttribute('src', appUrl);
        expect(screen.getByRole('button', { name: 'Protein targets' })).toBeInTheDocument();
    });
});
