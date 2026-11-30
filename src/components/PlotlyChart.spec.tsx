import { render, screen } from '@testing-library/react';
import { PlotParams } from 'react-plotly.js';

describe('PlotlyChart', () => {
    afterEach(() => {
        vi.doUnmock('react-plotly.js');
        vi.resetModules();
    });

    it.each(['component', 'default export object'])('renders a %s import', async (importShape) => {
        function Chart({ data }: PlotParams) {
            return <div role="img" aria-label="Plotly chart" data-series-count={data.length} />;
        }

        vi.doMock('react-plotly.js', () => ({
            default: importShape === 'component' ? Chart : { default: Chart },
        }));

        const { default: PlotlyChart } = await import('./PlotlyChart');
        render(<PlotlyChart data={[{ x: [1, 2], y: [3, 4] }]} layout={{}} />);
        expect(screen.getByRole('img', { name: 'Plotly chart' })).toHaveAttribute('data-series-count', '1');
    });
});
