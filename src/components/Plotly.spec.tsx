import { render, screen } from '@testing-library/react';
import { PlotParams } from 'react-plotly.js';
import BrainlifePlotly from './Plotly';

const mocks = vi.hoisted(() => ({ load: vi.fn(), render: vi.fn() }));

vi.mock('./PlotlyChart', () => {
    mocks.load();
    return {
        default: (props: PlotParams) => {
            mocks.render(props);
            return <div role="img" aria-label="Loaded plot" />;
        },
    };
});

it('loads Plotly only when a plot is rendered and passes through its data', async () => {
    expect(mocks.load).not.toHaveBeenCalled();
    const data = [{ x: [1, 2], y: [3, 4] }];
    const layout = { title: 'Results' };

    const { rerender } = render(<BrainlifePlotly plotlyData={data} plotlyLayout={layout} />);
    expect(await screen.findByRole('img', { name: 'Loaded plot' })).toBeInTheDocument();
    expect(mocks.load).toHaveBeenCalledOnce();
    expect(mocks.render).toHaveBeenLastCalledWith(
        expect.objectContaining({ data, layout: expect.objectContaining({ title: 'Results', autosize: true }) })
    );

    const updatedData = [{ x: [5], y: [6] }];
    rerender(<BrainlifePlotly plotlyData={updatedData} plotlyLayout={layout} fillHeight />);
    expect(mocks.render).toHaveBeenLastCalledWith(expect.objectContaining({ data: updatedData }));
    expect(mocks.load).toHaveBeenCalledOnce();
});
