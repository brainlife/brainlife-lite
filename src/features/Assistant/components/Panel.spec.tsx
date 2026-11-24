import { fireEvent, render, screen } from '@testing-library/react';
import { IPanel } from '../contexts/AssistantContext.types';
import Panel from './Panel';

// plotly can't load in jsdom, and AppRoutes drags in the whole app; the point here is malformed content
vi.mock('@/components/Plotly', () => ({ default: () => <div data-testid="plot" /> }));
vi.mock('./NavigatorPanel', () => ({ default: () => null }));

const renderPanel = (panel: Partial<IPanel>) =>
    render(<Panel panel={{ id: 'a', title: 'Title', ...panel } as IPanel} onClose={vi.fn()} />);

beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

describe('Panel content from the agent', () => {
    it('renders a well-formed plot', () => {
        renderPanel({ type: 'PLOT', content: { type: 'BAR', data: [{ x: 'a', y: 1 }] } });
        expect(screen.getByTestId('plot')).toBeInTheDocument();
    });

    it.each(['{not json', { type: 'BAR' }, undefined])('keeps the page up for a plot with content %j', (content) => {
        renderPanel({ type: 'PLOT', content });
        expect(screen.getByText('Title')).toBeInTheDocument();
        expect(screen.queryByTestId('plot')).not.toBeInTheDocument();
    });

    it('keeps the page up for a plot with a missing point', () => {
        renderPanel({ type: 'PLOT', content: { type: 'BAR', data: [{ x: 'a', y: 1 }, null] } });
        expect(screen.getByTestId('plot')).toBeInTheDocument();
    });

    it('keeps the page up for text that is not a string', () => {
        renderPanel({ type: 'TEXT', content: { not: 'text' } });
        expect(screen.getByText('Title')).toBeInTheDocument();
    });

    it('renders nothing for a visualization without a usable url', () => {
        const { container } = renderPanel({ type: 'VISUALIZATION', content: "{'url': broken" });
        expect(container.querySelector('iframe')).toBeNull();
    });

    it('falls back to the type for an untitled panel', () => {
        renderPanel({ type: 'TEXT', title: undefined, content: 'body' });
        expect(screen.getByText('TEXT')).toBeInTheDocument();
    });

    it('closes through its button', () => {
        const onClose = vi.fn();
        render(<Panel panel={{ id: 'a', title: 'Title', type: 'TEXT', content: 'body' }} onClose={onClose} />);

        fireEvent.click(screen.getByRole('button', { name: 'Close panel' }));

        expect(onClose.mock.calls).toEqual([['a']]);
    });
});
