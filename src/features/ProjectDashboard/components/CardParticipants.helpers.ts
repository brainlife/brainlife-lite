import type { Data, Layout } from 'plotly.js';
import type { DashboardPanel, NumericSeries } from '../ProjectDashboard.helpers';

export interface PlotColors {
    text: string;
    grid: string;
}

const round = (value: number) => Number(value.toPrecision(4));

/** A group's median with ±2 SD (thin) and ±1 SD (thick) whiskers; individuals as jittered points when shown. */
function groupTraces(series: NumericSeries, column: string): Data[] {
    const { label, color, values, bands } = series;
    const traces: Data[] = [];
    if (series.showPoints)
        traces.push({
            type: 'box',
            name: label,
            x: values.map(() => label),
            y: values,
            boxpoints: 'all',
            jitter: 0.5,
            pointpos: 0,
            line: { width: 0 },
            fillcolor: 'rgba(0,0,0,0)',
            marker: { color, size: 5, opacity: 0.6 },
            hoveron: 'points',
            hovertemplate: `${label} · ${column} %{y}<extra></extra>`,
        } as Data);
    if (bands.median === null) return traces;
    if (bands.lo2 !== null && bands.hi2 !== null)
        traces.push({
            type: 'scatter',
            mode: 'markers',
            x: [label],
            y: [bands.median],
            marker: { color, size: 1 },
            error_y: {
                type: 'data',
                symmetric: false,
                array: [bands.hi2 - bands.median],
                arrayminus: [bands.median - bands.lo2],
                color,
                thickness: 1.5,
                width: 8,
            },
            hoverinfo: 'skip',
        } as Data);
    const sd = bands.hi1 === null ? null : bands.hi1 - bands.median;
    traces.push({
        type: 'scatter',
        mode: 'markers',
        x: [label],
        y: [bands.median],
        marker: { color, size: 11, symbol: 'diamond', line: { color: 'white', width: 1 } },
        error_y: sd === null ? { visible: false } : { type: 'data', array: [sd], color, thickness: 5, width: 0 },
        hovertemplate:
            `${label} (n=${values.length}) · median ${round(bands.median)}` +
            (sd === null ? '' : ` · SD ${round(sd)}`) +
            '<extra></extra>',
    } as Data);
    return traces;
}

/**
 * Plotly data and layout for one panel. Numeric: a histogram of everyone, or per group a median ±1 SD/±2 SD with
 * the subjects drawn when the group is small. Categorical: subjects per level, stacked by group.
 */
export function panelPlot(panel: DashboardPanel, colors: PlotColors): { data: Data[]; layout: Partial<Layout> } {
    const axis = { gridcolor: colors.grid, linecolor: colors.grid, automargin: true };
    const base: Partial<Layout> = {
        showlegend: false,
        margin: { l: 48, r: 12, t: 12, b: 44 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: colors.text, size: 11 },
    };
    const title = { text: `${panel.column} (n=${panel.n})`, standoff: 4 };
    const subjectsAxis = { ...axis, title: { text: 'subjects', standoff: 4 } };
    if (panel.kind === 'categorical')
        return {
            data: panel.series.map(
                (series) =>
                    ({
                        type: 'bar',
                        name: series.label,
                        x: panel.levels,
                        y: series.counts,
                        marker: { color: series.color },
                        hovertemplate: `${panel.grouped ? `${series.label} · ` : ''}%{x}: %{y} subjects<extra></extra>`,
                    }) as Data
            ),
            layout: { ...base, barmode: 'stack', xaxis: { ...axis, type: 'category', title }, yaxis: subjectsAxis },
        };
    if (!panel.grouped)
        return {
            data: panel.series.map(
                (series) =>
                    ({
                        type: 'histogram',
                        x: series.values,
                        marker: { color: series.color },
                        hovertemplate: `${panel.column} %{x}: %{y} subjects<extra></extra>`,
                    }) as Data
            ),
            layout: { ...base, xaxis: { ...axis, title }, yaxis: subjectsAxis },
        };
    return {
        data: panel.series.flatMap((series) => groupTraces(series, panel.column)),
        layout: {
            ...base,
            boxmode: 'overlay',
            xaxis: { ...axis, type: 'category' },
            yaxis: { ...axis, title },
        },
    };
}
