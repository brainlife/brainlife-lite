import { render, screen } from '@testing-library/react';
import { ReadOnlyAssistantProvider } from '../contexts/AssistantContext';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';
import VisualizationMessage from './VisualizationMessage';

const renderMessage = (url: unknown) => {
    const message: IMessage = {
        id: 'viz',
        type: EMessageType.VISUALIZATION,
        author: 'AGENT',
        content: { url },
        sentAt: new Date(),
    };
    return render(
        <ReadOnlyAssistantProvider>
            <VisualizationMessage message={message} />
        </ReadOnlyAssistantProvider>
    );
};

describe('VisualizationMessage', () => {
    it('embeds an https url', () => {
        renderMessage('https://neuroglancer.example/view');
        expect(screen.getByTitle('Neuroglancer Visualization')).toHaveAttribute(
            'src',
            'https://neuroglancer.example/view'
        );
    });

    // the url comes from the agent, and an iframe src can run script in our origin, where the JWT lives
    it.each([
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'http://example.com',
        'nope',
        undefined,
    ])('embeds nothing for %s', (url) => {
        const { container } = renderMessage(url);
        expect(container.querySelector('iframe')).toBeNull();
    });
});
