import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { ComponentProps } from 'react';
import { IAssistantContext, ReadOnlyAssistantProvider } from '@/domains/assistantChat/AssistantContext';
import SessionModal from './SessionModal';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
// plotly can't load in jsdom, and the preview's plots aren't the point here
vi.mock('@/ui/Plotly', () => ({ default: () => null }));

const mockGet = vi.mocked(axiosInstance.get);

const sessionWithText = (id: string) => ({
    data: { session: { id, history: [{ id: `m-${id}`, type: 'TEXT', author: 'user', content: `preview of ${id}` }] } },
});

function renderModal(liveChat?: Partial<IAssistantContext>, props: Partial<ComponentProps<typeof SessionModal>> = {}) {
    return render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <ReadOnlyAssistantProvider overrides={liveChat}>
                <SessionModal
                    open
                    onClose={vi.fn()}
                    sessions={[
                        { id: 'slow', name: 'Slow session', user: 'user-1' },
                        { id: 'fast', name: 'Fast session', user: 'user-1' },
                    ]}
                    sessionsLoading={false}
                    onLoadSession={vi.fn()}
                    onDeleteSession={vi.fn()}
                    {...props}
                />
            </ReadOnlyAssistantProvider>
        </QueryClientProvider>
    );
}

describe('SessionModal preview', () => {
    it('keeps showing the selected session when an earlier selection answers late', async () => {
        const responses: Record<string, (value: unknown) => void> = {};
        mockGet.mockImplementation(
            (url: string) => new Promise((resolve) => (responses[url.split('/').pop()!] = resolve))
        );
        renderModal();

        fireEvent.click(screen.getByText('Slow session'));
        fireEvent.click(screen.getByText('Fast session'));

        await act(async () => responses.fast(sessionWithText('fast')));
        expect(await screen.findByText('preview of fast')).toBeInTheDocument();

        await act(async () => responses.slow(sessionWithText('slow')));
        expect(screen.getByText('preview of fast')).toBeInTheDocument();
        expect(screen.queryByText('preview of slow')).not.toBeInTheDocument();
    });

    it('does not offer feedback on a previewed message, which belongs to another session', async () => {
        mockGet.mockResolvedValue({
            data: {
                session: {
                    id: 'fast',
                    history: [{ id: 'agent-1', type: 'TEXT', author: 'AGENT', content: 'previewed answer' }],
                },
            },
        });
        renderModal({ currentSessionId: 'open-session', sendFeedback: vi.fn() });

        fireEvent.click(screen.getByText('Fast session'));

        expect(await screen.findByText('previewed answer')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Good response' })).not.toBeInTheDocument();
    });
});

describe('SessionModal delete', () => {
    const row = () => screen.getByText('Fast session').closest<HTMLElement>('[role="button"]')!;
    const deleteIcon = () => {
        fireEvent.mouseEnter(row());
        return screen.getByRole('button', { name: /^Delete \(Shift/ });
    };

    beforeEach(() => {
        mockGet.mockResolvedValue(sessionWithText('fast'));
    });

    it('asks before deleting, and deletes once confirmed', () => {
        const onDelete = vi.fn();
        renderModal(undefined, { onDeleteSession: onDelete });

        fireEvent.click(deleteIcon());
        expect(screen.getByText('Delete?')).toBeInTheDocument();
        expect(onDelete).not.toHaveBeenCalled();

        fireEvent.click(within(row()).getByRole('button', { name: 'Delete' }));
        expect(onDelete.mock.calls).toEqual([['fast']]);
    });

    it('keeps the session when the confirmation is cancelled', () => {
        const onDelete = vi.fn();
        renderModal(undefined, { onDeleteSession: onDelete });

        fireEvent.click(deleteIcon());
        fireEvent.click(within(row()).getByRole('button', { name: 'Cancel' }));

        expect(screen.queryByText('Delete?')).not.toBeInTheDocument();
        expect(onDelete).not.toHaveBeenCalled();
    });

    it('drops the confirmation when the pointer leaves the row', () => {
        const onDelete = vi.fn();
        renderModal(undefined, { onDeleteSession: onDelete });

        fireEvent.click(deleteIcon());
        fireEvent.mouseLeave(row());

        expect(screen.queryByText('Delete?')).not.toBeInTheDocument();
        expect(onDelete).not.toHaveBeenCalled();
    });

    it('skips the confirmation on Shift+click', () => {
        const onDelete = vi.fn();
        renderModal(undefined, { onDeleteSession: onDelete });

        fireEvent.click(deleteIcon(), { shiftKey: true });

        expect(onDelete.mock.calls).toEqual([['fast']]);
    });

    it('stops previewing the session it deleted', async () => {
        renderModal();
        fireEvent.click(screen.getByText('Fast session'));
        expect(await screen.findByText('preview of fast')).toBeInTheDocument();

        fireEvent.click(deleteIcon(), { shiftKey: true });

        expect(screen.getByText('Select a conversation to preview')).toBeInTheDocument();
    });
});

describe('SessionModal list', () => {
    it('lists the most recently active conversations first', () => {
        renderModal(undefined, {
            sessions: [
                { id: 'a', name: 'Old', user: 'u', createdAt: '2026-01-01T12:00:00Z' },
                // created first, but updated last
                {
                    id: 'b',
                    name: 'Updated',
                    user: 'u',
                    createdAt: '2025-01-01T12:00:00Z',
                    updatedAt: '2026-03-01T12:00:00Z',
                },
                { id: 'c', name: 'Middle', user: 'u', createdAt: '2026-02-01T12:00:00Z' },
            ],
        });

        const names = ['Old', 'Updated', 'Middle'].map((name) => screen.getByText(name));
        expect(names[1].compareDocumentPosition(names[2])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(names[2].compareDocumentPosition(names[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('dates a conversation by its last update', () => {
        renderModal(undefined, {
            sessions: [
                {
                    id: 'a',
                    name: 'One',
                    user: 'u',
                    createdAt: '2025-01-15T12:00:00Z',
                    updatedAt: '2026-03-15T12:00:00Z',
                },
            ],
        });

        expect(screen.getByText(/Mar 15, 2026/)).toBeInTheDocument();
    });

    it('names a conversation without one', () => {
        renderModal(undefined, { sessions: [{ id: 'a', name: '', user: 'u' }] });
        expect(screen.getByText('Untitled')).toBeInTheDocument();
    });

    it('says when there are no conversations', () => {
        renderModal(undefined, { sessions: [] });
        expect(screen.getByText('No conversations yet')).toBeInTheDocument();
    });

    it('shows a spinner while they load, rather than saying there are none', () => {
        renderModal(undefined, { sessions: [], sessionsLoading: true });

        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('No conversations yet')).not.toBeInTheDocument();
    });
});

describe('SessionModal opening', () => {
    const openButton = (name = 'Open conversation') => screen.getByRole('button', { name });

    beforeEach(() => {
        mockGet.mockResolvedValue(sessionWithText('fast'));
    });

    it('has nothing to open until one is selected', () => {
        renderModal();

        expect(screen.getByText('Select a conversation to preview')).toBeInTheDocument();
        expect(openButton()).toBeDisabled();
    });

    it('opens the selected conversation and closes', () => {
        const onLoadSession = vi.fn();
        const onClose = vi.fn();
        renderModal(undefined, { onLoadSession, onClose });

        fireEvent.click(screen.getByText('Fast session'));
        fireEvent.click(openButton());

        expect(onLoadSession.mock.calls).toEqual([['fast']]);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not reopen the conversation already open', () => {
        renderModal(undefined, { currentSessionId: 'fast' });

        fireEvent.click(screen.getByText('Fast session'));

        expect(openButton('Already open')).toBeDisabled();
    });

    it('closes without opening anything on cancel', () => {
        const onLoadSession = vi.fn();
        const onClose = vi.fn();
        renderModal(undefined, { onLoadSession, onClose });

        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(onLoadSession).not.toHaveBeenCalled();
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('previews only what a reader would see', async () => {
        mockGet.mockResolvedValue({
            data: {
                session: {
                    id: 'fast',
                    history: [{ id: 'r1', type: 'REASONING_STEP', author: 'AGENT', content: { phase: 'thought' } }],
                },
            },
        });
        renderModal();

        fireEvent.click(screen.getByText('Fast session'));

        expect(await screen.findByText('No messages in this conversation')).toBeInTheDocument();
    });
});
