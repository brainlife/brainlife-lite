import { fireEvent, render, screen } from '@testing-library/react';
import { IAssistantContext, ReadOnlyAssistantProvider } from '../contexts/AssistantContext';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';
import MessageFeedback from './MessageFeedback';

const message = (feedback?: IMessage['feedback']): IMessage => ({
    id: 'message-1',
    type: EMessageType.TEXT,
    author: 'AGENT',
    content: 'answer',
    sentAt: new Date(),
    feedback,
});

function renderFeedback(feedback?: IMessage['feedback'], context: Partial<IAssistantContext> = {}) {
    const sendFeedback = vi.fn();
    render(
        <ReadOnlyAssistantProvider overrides={{ currentSessionId: 'session-1', sendFeedback, ...context }}>
            <MessageFeedback message={message(feedback)} />
        </ReadOnlyAssistantProvider>
    );
    return sendFeedback;
}

const goodButton = () => screen.getByRole('button', { name: 'Good response' });
const badButton = () => screen.getByRole('button', { name: 'Bad response' });

describe('MessageFeedback', () => {
    it('sends a thumbs up for the message', () => {
        const sendFeedback = renderFeedback();

        fireEvent.click(goodButton());

        expect(sendFeedback.mock.calls).toEqual([['message-1', 'up']]);
    });

    it('sends a thumbs down for the message', () => {
        const sendFeedback = renderFeedback();

        fireEvent.click(badButton());

        expect(sendFeedback.mock.calls).toEqual([['message-1', 'down']]);
    });

    it('marks only the choice already made', () => {
        renderFeedback('down');

        expect(badButton()).toHaveClass('MuiIconButton-colorPrimary');
        expect(goodButton()).not.toHaveClass('MuiIconButton-colorPrimary');
    });

    it('marks nothing before a choice is made', () => {
        renderFeedback();

        expect(badButton()).not.toHaveClass('MuiIconButton-colorPrimary');
        expect(goodButton()).not.toHaveClass('MuiIconButton-colorPrimary');
    });

    it('stays hidden without a session to record it against', () => {
        renderFeedback(undefined, { currentSessionId: undefined });

        expect(screen.queryByRole('button', { name: 'Good response' })).not.toBeInTheDocument();
    });
});
