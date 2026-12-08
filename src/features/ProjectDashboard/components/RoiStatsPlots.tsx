import type { Data, Layout } from 'plotly.js';
import type { RankedRoi, RoiEffects, RoiGroup } from '../hooks/useRoiStats';
import { withAlpha } from './TractProfilePlots';

export const RANKED_TOP = 25;
const PX_PER_ROI = 16;
/** |d| from which a group effect is emphasised (a medium effect); |r| for a numeric split. */
export const EMPHASIS_D = 0.5;
export const EMPHASIS_R = 0.3;
/** Plot-area widths from which the three ROI panels sit in three columns, or in two (ranked and effect on top). */
const THREE_COLUMNS = 1100;
const TWO_COLUMNS = 560;

export function rankedHeight(count: number): number {
    return Math.max(260, count * PX_PER_ROI + 60);
}

export interface RoiPanelLayout {
    columns: number;
    /** CSS grid-template-areas of the panels a (ranked), b (distribution) and c (group effect) */
    areas: string;
}

/**
 * Where the three panels go for a plot area `width` px wide. With effects: a | b | c on a wide area, else a and c
 * (both one row per ROI, so equally tall) above b. Without (no split), c is a one-line note under a and b.
 */
export function roiPanelLayout(width: number, effects: boolean): RoiPanelLayout {
    if (width > 0 && width < TWO_COLUMNS) return { columns: 1, areas: '"a" "b" "c"' };
    if (!effects) return { columns: 2, areas: '"a b" "c c"' };
    if (width === 0 || width >= THREE_COLUMNS) return { columns: 3, areas: '"a b c"' };
    return { columns: 2, areas: '"a c" "b b"' };
}

interface Options {
    highlighted: string | null;
    highlightColor: string;
    measure: string;
    /** numeric split column (x-axis title of the scatter) */
    splitColumn?: string | null;
}

/** Violin per group (every subject when the group is small), or a scatter against the numeric split column. */
export function distributionTraces(
    groups: RoiGroup[],
    numeric: boolean,
    options: Options
): { data: Data[]; layout: Partial<Layout> } {
    const { highlighted, highlightColor, measure } = options;
    const data: Data[] = [];
    if (numeric) {
        for (const g of groups) {
            if (!g.points.length) continue;
            data.push({
                type: 'scatter',
                mode: 'markers',
                x: g.points.map((p) => p.x),
                y: g.points.map((p) => p.value),
                customdata: g.points.map((p) => p.subject),
                text: g.points.map((p) => p.subject),
                marker: {
                    color: g.points.map((p) => (p.subject === highlighted ? highlightColor : g.color)),
                    size: g.points.map((p) => (p.subject === highlighted ? 12 : 6)),
                },
                hovertemplate: '%{text}<br>%{x}: %{y:.4f}<extra></extra>',
                showlegend: false,
            } as Data);
        }
        return {
            data,
            layout: {
                xaxis: { title: { text: options.splitColumn ?? '', standoff: 4 } },
                yaxis: { title: { text: measure } },
            },
        };
    }
    for (const g of groups) {
        if (!g.points.length) continue;
        data.push({
            type: 'violin',
            x: g.points.map(() => `${g.group} (n=${g.points.length})`),
            y: g.points.map((p) => p.value),
            customdata: g.points.map((p) => p.subject),
            text: g.points.map((p) => p.subject),
            name: `${g.group} (n=${g.points.length})`,
            points: g.showPoints ? 'all' : false,
            box: { visible: true },
            meanline: { visible: false },
            spanmode: 'hard',
            line: { color: g.color },
            fillcolor: withAlpha(g.color, 0.25),
            marker: { color: g.color, size: 5 },
            jitter: 0.4,
            pointpos: 0,
            hovertemplate: '%{text}: %{y:.4f}<extra></extra>',
        } as Data);
    }
    const marked = groups
        .flatMap((g) => g.points.map((p) => ({ ...p, name: g.group })))
        .find((p) => p.subject === highlighted);
    if (marked) {
        data.push({
            type: 'scatter',
            mode: 'markers',
            x: [`${marked.name} (n=${groups.find((g) => g.group === marked.name)?.points.length})`],
            y: [marked.value],
            customdata: [marked.subject],
            name: marked.subject,
            marker: { color: highlightColor, size: 12, symbol: 'diamond' },
            hovertemplate: `${marked.subject}: %{y:.4f}<extra></extra>`,
        } as Data);
    }
    return { data, layout: { yaxis: { title: { text: measure } } } };
}

interface RankedOptions {
    color: string;
    measure: string;
    /** the ROI the other panels show */
    selected: string;
    selectedColor: string;
    outlierColor: string;
}

/**
 * Ranked dot plot: per-ROI median with ±1 SD (thick) and ±2 SD (thin) whiskers, highest median on top; the selected
 * ROI is drawn larger, and ROIs with outlier subjects (|z| > 3) get a marker at the end of their whisker.
 */
export function rankedTraces(ranked: RankedRoi[], options: RankedOptions): { data: Data[]; layout: Partial<Layout> } {
    const { color, measure, selected, selectedColor, outlierColor } = options;
    const names = ranked.map((r) => r.roi);
    const whisker = (lo: keyof RankedRoi, hi: keyof RankedRoi, width: number): Data =>
        ({
            type: 'scatter',
            mode: 'markers',
            x: ranked.map((r) => r.median),
            y: names,
            marker: { color, size: 1, opacity: 0 },
            error_x: {
                type: 'data',
                symmetric: false,
                array: ranked.map((r) => (r[hi] === null ? 0 : (r[hi] as number) - r.median)),
                arrayminus: ranked.map((r) => (r[lo] === null ? 0 : r.median - (r[lo] as number))),
                color: withAlpha(color, width > 1.5 ? 0.9 : 0.4),
                thickness: width,
                width: 0,
            },
            hoverinfo: 'skip',
            showlegend: false,
        }) as Data;
    const dots = {
        type: 'scatter',
        mode: 'markers',
        x: ranked.map((r) => r.median),
        y: names,
        marker: {
            color: ranked.map((r) => (r.roi === selected ? selectedColor : color)),
            size: ranked.map((r) => (r.roi === selected ? 11 : 7)),
        },
        hovertemplate: '%{y}<br>median %{x:.4f}<extra></extra>',
        showlegend: false,
    } as Data;
    const flagged = ranked.filter((r) => r.outliers > 0);
    const outliers = {
        type: 'scatter',
        mode: 'markers',
        x: flagged.map((r) => r.hi2 ?? r.median),
        y: flagged.map((r) => r.roi),
        text: flagged.map((r) => `${r.outliers} subject${r.outliers === 1 ? '' : 's'} beyond 3 SD`),
        name: 'outlier subjects (|z| > 3)',
        marker: { color: outlierColor, size: 8, symbol: 'triangle-left' },
        hovertemplate: '%{y}: %{text}<extra></extra>',
        showlegend: flagged.length > 0,
    } as Data;
    return {
        data: [whisker('lo2', 'hi2', 1), whisker('lo1', 'hi1', 3), dots, outliers],
        layout: {
            xaxis: { title: { text: `${measure} median ± 1 / 2 SD`, standoff: 4 } },
            yaxis: { autorange: 'reversed', type: 'category', automargin: true, tickfont: { size: 10 } },
            margin: { l: 12, t: flagged.length ? 24 : 4 },
        } as Partial<Layout>,
    };
}

interface EffectOptions {
    color: string;
    mutedColor: string;
    selected: string;
    selectedColor: string;
}

/**
 * Per-ROI group effect, largest |value| on top: Cohen's d with its 95% CI (|d| ≥ 0.5 emphasised, guides at ±0.5),
 * or Spearman's r (|r| ≥ 0.3 emphasised). Descriptive: no p-values.
 */
export function effectTraces(effects: RoiEffects, options: EffectOptions): { data: Data[]; layout: Partial<Layout> } {
    const { color, mutedColor, selected, selectedColor } = options;
    const isD = effects.kind === 'd';
    const limit = isD ? EMPHASIS_D : EMPHASIS_R;
    const rows = effects.rows;
    const tint = (value: number, roi: string) =>
        roi === selected ? selectedColor : Math.abs(value) >= limit ? color : mutedColor;
    const trace = {
        type: 'scatter',
        mode: 'markers',
        x: rows.map((r) => r.value),
        y: rows.map((r) => r.roi),
        marker: {
            color: rows.map((r) => tint(r.value, r.roi)),
            size: rows.map((r) => (r.roi === selected ? 11 : Math.abs(r.value) >= limit ? 8 : 6)),
        },
        ...(isD
            ? {
                  error_x: {
                      type: 'data',
                      symmetric: false,
                      array: rows.map((r) => (r.hi ?? r.value) - r.value),
                      arrayminus: rows.map((r) => r.value - (r.lo ?? r.value)),
                      color: withAlpha(mutedColor, 0.8),
                      thickness: 1.5,
                      width: 0,
                  },
                  customdata: rows.map((r) => [r.lo, r.hi]),
                  hovertemplate: '%{y}<br>d = %{x:.2f} [%{customdata[0]:.2f}, %{customdata[1]:.2f}]<extra></extra>',
              }
            : { hovertemplate: '%{y}<br>r = %{x:.2f}<extra></extra>' }),
        showlegend: false,
    } as Data;
    const guide = (x: number, dash: string) => ({
        type: 'line' as const,
        xref: 'x' as const,
        yref: 'paper' as const,
        x0: x,
        x1: x,
        y0: 0,
        y1: 1,
        line: { color: mutedColor, width: 1, dash },
    });
    return {
        data: [trace],
        layout: {
            xaxis: {
                title: {
                    text: isD ? `Cohen's d, ${effects.names[1]} − ${effects.names[0]} (95% CI)` : "Spearman's r",
                    standoff: 4,
                },
                zeroline: false,
                ...(isD ? {} : { range: [-1, 1] }),
            },
            yaxis: { autorange: 'reversed', type: 'category', automargin: true, tickfont: { size: 10 } },
            shapes: [guide(0, 'solid'), guide(-limit, 'dot'), guide(limit, 'dot')],
            margin: { l: 12, t: 4 },
        } as Partial<Layout>,
    };
}
