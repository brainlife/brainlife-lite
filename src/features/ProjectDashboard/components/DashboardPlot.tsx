import type { Config, Data, Layout, PlotMouseEvent } from 'plotly.js';
import { Box, Skeleton } from '@mui/material';
import { lazy, Suspense, useMemo } from 'react';
import useElementSize from '../hooks/useElementSize';
import useSchemeTheme from '../hooks/useSchemeTheme';

interface DashboardPlotProps {
    data: Data[];
    layout?: Partial<Layout>;
    onClick?: (event: Readonly<PlotMouseEvent>) => void;
    filename?: string;
    height?: number | ((width: number) => number);
    aspect?: number;
    heightRange?: [number, number];
}

const PlotlyChart = lazy(() => import('@/components/PlotlyChart'));

const FALLBACK_WIDTH = 600;
const DEFAULT_RANGE: [number, number] = [320, 640];

export default function DashboardPlot({
    data,
    layout,
    onClick,
    filename = 'dashboard',
    height,
    aspect = 0.6,
    heightRange = DEFAULT_RANGE,
}: DashboardPlotProps) {
    const theme = useSchemeTheme();
    const [ref, box] = useElementSize<HTMLDivElement>();
    const width = box.width || FALLBACK_WIDTH;
    const [lowest, highest] = heightRange;
    const minHeight = Math.round(
        typeof height === 'function' ? height(width) : height ?? Math.min(highest, Math.max(lowest, width * aspect))
    );
    const themed = useMemo<Partial<Layout>>(() => {
        const axisColors = {
            gridcolor: theme.palette.divider,
            linecolor: theme.palette.divider,
            automargin: true,
        };
        const subplotAxes = Object.fromEntries(
            Object.keys(layout ?? {})
                .filter((key) => /^[xy]axis\d+$/.test(key))
                .map((key) => [key, { ...axisColors, ...(layout as Record<string, object>)[key] }])
        );
        return {
            autosize: true,
            // the measured box, so the plot follows the card when it grows (window resize alone would miss it)
            ...(box.width && box.height ? { width: box.width, height: box.height } : {}),
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: theme.palette.text.primary, family: theme.typography.fontFamily, size: 12 },
            ...layout,
            margin: { l: 48, r: 12, t: 28, b: 44, ...layout?.margin },
            legend: { orientation: 'h', x: 0, xanchor: 'left', y: 1.02, yanchor: 'bottom', ...layout?.legend },
            ...subplotAxes,
            xaxis: { ...axisColors, ...layout?.xaxis },
            yaxis: { ...axisColors, ...layout?.yaxis },
        };
    }, [layout, theme, box.width, box.height]);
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
                        void import('plotly.js/dist/plotly').then(({ default: Plotly }) =>
                            Plotly.downloadImage(gd, { format: 'svg', filename, width: 900, height: 600 })
                        );
                    },
                },
            ],
        }),
        [filename]
    );

    return (
        <Box ref={ref} sx={{ position: 'relative', flex: '1 1 auto', width: '100%', minWidth: 0, minHeight }}>
            <Box sx={{ position: 'absolute', inset: 0 }}>
                <Suspense fallback={<Skeleton variant="rounded" width="100%" height="100%" />}>
                    <PlotlyChart
                        data={data}
                        layout={themed}
                        config={config}
                        onClick={onClick}
                        useResizeHandler
                        style={{ width: '100%', height: '100%' }}
                    />
                </Suspense>
            </Box>
        </Box>
    );
}
