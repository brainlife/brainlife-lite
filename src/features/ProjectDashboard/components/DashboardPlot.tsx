import PlotlyChart from '@/components/PlotlyChart';
import type { Config, Data, Layout, PlotMouseEvent } from 'plotly.js';
import { useMemo } from 'react';
import useSchemeTheme from '../hooks/useSchemeTheme';

type PlotlyStatic = { downloadImage: (gd: never, opts: object) => Promise<string> };

interface DashboardPlotProps {
    data: Data[];
    layout?: Partial<Layout>;
    onClick?: (event: Readonly<PlotMouseEvent>) => void;
    filename?: string;
    height?: number;
}

/** react-plotly wrapper that takes its colours and font from the MUI theme. */
export default function DashboardPlot({ data, layout, onClick, filename = 'dashboard', height }: DashboardPlotProps) {
    const theme = useSchemeTheme();
    const themed = useMemo<Partial<Layout>>(() => {
        const axisColors = { gridcolor: theme.palette.divider, linecolor: theme.palette.divider };
        // subplot axes (xaxis2, yaxis3, ...) are coloured like the first ones
        const subplotAxes = Object.fromEntries(
            Object.keys(layout ?? {})
                .filter((key) => /^[xy]axis\d+$/.test(key))
                .map((key) => [key, { ...axisColors, ...(layout as Record<string, object>)[key] }])
        );
        return {
            autosize: true,
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: theme.palette.text.primary, family: theme.typography.fontFamily, size: 12 },
            margin: { l: 60, r: 10, t: 10, b: 50 },
            ...layout,
            ...(height ? { height } : {}),
            ...subplotAxes,
            xaxis: { ...axisColors, ...layout?.xaxis },
            yaxis: { ...axisColors, ...layout?.yaxis },
        };
    }, [layout, height, theme]);
    const config = useMemo<Partial<Config>>(
        () => ({
            responsive: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['lasso2d', 'select2d'],
            toImageButtonOptions: { format: 'png', filename },
            modeBarButtonsToAdd: [
                {
                    name: 'Download SVG',
                    title: 'Download plot as SVG',
                    icon: {
                        width: 857.1,
                        height: 1000,
                        path: 'm214-7h429v214h-429v-214z m500 0h72v500h-572v-500h72v214h428v-214z m-572 571v-71h572v71h-572z',
                    },
                    click: (gd) => {
                        // the same bundle react-plotly.js uses, so no second Plotly chunk is loaded
                        // @ts-expect-error plotly.js/dist/plotly has no type declarations
                        void import('plotly.js/dist/plotly').then(({ default: Plotly }: { default: PlotlyStatic }) =>
                            Plotly.downloadImage(gd as never, { format: 'svg', filename, width: 900, height: 600 })
                        );
                    },
                },
            ],
        }),
        [filename]
    );

    return (
        <PlotlyChart
            data={data}
            layout={themed}
            config={config}
            onClick={onClick}
            useResizeHandler
            style={{ width: '100%', height: height ?? '100%' }}
        />
    );
}
