import { fireEvent, render, screen } from '@testing-library/react';
import { IAssistantContext, ReadOnlyAssistantProvider } from '../contexts/AssistantContext';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';
import TextMessage from './TextMessage';

const message = (author: string, content: string): IMessage => ({
    id: 'message-1',
    type: EMessageType.TEXT,
    author,
    content,
    sentAt: new Date(),
});

function renderText(author: string, content: string, context: Partial<IAssistantContext> = {}) {
    const focusPanel = vi.fn();
    render(
        <ReadOnlyAssistantProvider overrides={{ focusPanel, ...context }}>
            <TextMessage message={message(author, content)} />
        </ReadOnlyAssistantProvider>
    );
    return focusPanel;
}

describe('TextMessage from the agent', () => {
    it('renders markdown', () => {
        renderText('AGENT', 'Donepezil inhibits **acetylcholinesterase**');
        expect(screen.getByText('acetylcholinesterase').tagName).toBe('STRONG');
    });

    it('brings the panel into view from a panel link', () => {
        const focusPanel = renderText('AGENT', 'See [the table](panel://targets)');

        fireEvent.click(screen.getByText('the table'));

        expect(focusPanel.mock.calls).toEqual([['targets']]);
    });

    it('leaves an ordinary link alone', () => {
        const focusPanel = renderText('AGENT', 'See [the docs](https://example.com/docs)');
        const link = screen.getByRole('link', { name: 'the docs' });
        expect(link).toHaveAttribute('href', 'https://example.com/docs');
        // stops jsdom trying to navigate; what matters is that the app doesn't treat it as a panel
        link.addEventListener('click', (event) => event.preventDefault());

        fireEvent.click(link);

        expect(focusPanel).not.toHaveBeenCalled();
    });

    it('offers feedback within a session', () => {
        renderText('AGENT', 'answer', { currentSessionId: 'session-1' });
        expect(screen.getByRole('button', { name: 'Good response' })).toBeInTheDocument();
    });
});

describe('TextMessage from the user', () => {
    it('shows the text as typed, not as markdown', () => {
        renderText('user-1', 'keep **these** stars');
        expect(screen.getByText('keep **these** stars')).toBeInTheDocument();
    });

    it('never offers feedback', () => {
        renderText('user-1', 'question', { currentSessionId: 'session-1' });
        expect(screen.queryByRole('button', { name: 'Good response' })).not.toBeInTheDocument();
    });
});
