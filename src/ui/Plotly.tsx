import { Skeleton } from '@mui/material';
import { lazy, Suspense, useEffect, useState } from 'react';

const Plot = lazy(() => import('./PlotlyChart'));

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
            <Suspense fallback={<Skeleton variant="rounded" height={fillHeight ? '100%' : 200} />}>
                <Plot
                    data={chartState?.data}
                    layout={chartState?.layout}
                    config={{ autosizable: true }}
                    useResizeHandler={true}
                    style={{ width: '100%', height: '100%' }}
                />
            </Suspense>
        </div>
    );
}

export default BrainlifePlotly;
