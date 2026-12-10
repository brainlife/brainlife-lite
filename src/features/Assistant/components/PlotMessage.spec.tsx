import { render, screen } from '@testing-library/react';
import { ReadOnlyAssistantProvider } from '../contexts/AssistantContext';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';
import PlotMessage from './PlotMessage';

type PlottedProps = { plotlyData: Array<Record<string, unknown>>; plotlyLayout: unknown };
const plotted = vi.hoisted(() => ({ props: undefined as PlottedProps | undefined }));

// plotly can't load in jsdom; what's handed to it is the point here
vi.mock('@/components/Plotly', () => ({
    default: (props: PlottedProps) => {
        plotted.props = props;
        return null;
    },
}));

const data = [
    { x: 'AChE', y: 8.17 },
    { x: 'BChE', y: 5.13 },
];

function renderPlot(content: object, currentSessionId?: string) {
    const message: IMessage = {
        id: 'plot',
        type: EMessageType.PLOT,
        author: 'AGENT',
        content: { data, ...content },
        sentAt: new Date(),
    };
    return render(
        <ReadOnlyAssistantProvider overrides={{ currentSessionId }}>
            <PlotMessage message={message} />
        </ReadOnlyAssistantProvider>
    );
}

describe('PlotMessage', () => {
    beforeEach(() => {
        plotted.props = undefined;
    });

    it('draws a line through the points', () => {
        renderPlot({ type: 'LINE' });
        expect(plotted.props?.plotlyData).toEqual([
            {
                x: ['AChE', 'BChE'],
                y: [8.17, 5.13],
            },
        ]);
    });

    it('draws bars', () => {
        renderPlot({ type: 'BAR' });
        expect(plotted.props?.plotlyData).toEqual([{ type: 'bar', x: ['AChE', 'BChE'], y: [8.17, 5.13] }]);
    });

    it('draws bars for a type it does not know', () => {
        renderPlot({ type: 'PIE' });
        expect(plotted.props?.plotlyData[0].type).toBe('bar');
    });

    it.each(['LINE', 'BAR'])('labels a %s plot', (type) => {
        renderPlot({ type, title: 'Inhibition', xLabel: 'Target', yLabel: 'pKi' });
        expect(plotted.props?.plotlyLayout).toEqual({
            title: 'Inhibition',
            xaxis: { title: 'Target' },
            yaxis: { title: 'pKi' },
        });
    });

    it.each(['LINE', 'BAR'])('leaves the layout of an unlabelled %s plot to plotly', (type) => {
        renderPlot({ type });
        expect(plotted.props?.plotlyLayout).toEqual({});
    });

    it('offers feedback within a session', () => {
        renderPlot({ type: 'BAR' }, 'session-1');
        expect(screen.getByRole('button', { name: 'Good response' })).toBeInTheDocument();
    });

    // plots come from the agent, and an exception here would take the whole page down
    it.each([
        ['no data', { type: 'BAR', data: undefined }],
        ['null data', { type: 'LINE', data: null }],
        ['data that is not a list', { type: 'BAR', data: 'AChE' }],
    ])('renders nothing for %s', (_, content) => {
        const { container } = renderPlot(content, 'session-1');

        expect(plotted.props).toBeUndefined();
        expect(container).toBeEmptyDOMElement();
    });

    it('does not fail on a missing point', () => {
        renderPlot({ type: 'BAR', data: [{ x: 'AChE', y: 8.17 }, null] });
        expect(plotted.props?.plotlyData[0].x).toEqual(['AChE', undefined]);
    });
});
