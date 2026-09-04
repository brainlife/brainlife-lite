import { useEffect, useRef, useState } from 'react';
import Plot from 'react-plotly.js';

function BrainlifePlotly({
    plotlyData = [],
    plotlyLayout = {},
    fillHeight = false,
}: {
    plotlyData: Plotly.Data[] | undefined;
    plotlyLayout: Partial<Plotly.Layout> | undefined;
    fillHeight?: boolean;
}) {
    const [chartState, setChartState] = useState<{
        data: Partial<Plotly.Data>[];
        layout: Partial<Plotly.Layout>;
    }>({ data: [], layout: {} });
    const plotlyRef = useRef<Plot>(null);

    useEffect(() => {
        setChartState({
            data: plotlyData,
            layout: {
                ...plotlyLayout,
                font: {
                    ...plotlyLayout.font,
                    size: 10,
                },
                autosize: true,
                width: undefined,
                height: undefined,
            },
        });
    }, [plotlyData, plotlyLayout]);

    return (
        <div style={{ width: '100%', maxWidth: '100%', ...(fillHeight ? { height: '100%' } : {}) }}>
            <Plot
                ref={plotlyRef}
                data={chartState?.data}
                layout={chartState?.layout}
                config={{ autosizable: true }}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
            />
        </div>
    );
}

export default BrainlifePlotly;
