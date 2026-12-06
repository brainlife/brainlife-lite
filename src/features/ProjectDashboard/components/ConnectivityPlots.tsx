import type { Data, Layout } from 'plotly.js';
import type { EdgeResult } from '../hooks/useConnectivity';
import { withAlpha } from './TractProfilePlots';

export const STRENGTH_TOP = 40;
/** Above this many nodes the heatmap hides its tick labels. */
export const MAX_TICK_LABELS = 100;
const MAX_READABLE_TICKS = 10;
const MAX_HOVER_LABELS = 150;
const PX_PER_NODE = 18;

export function strengthHeight(count: number): number {
    return Math.max(320, count * PX_PER_NODE + 80);
}

/** Display name of a label from meta.json (a string, or an object with a name). */
export function labelName(label: unknown, index: number): string {
    if (typeof label === 'string' || typeof label === 'number') return String(label);
    if (label && typeof label === 'object') {
        const o = label as Record<string, unknown>;
        const name = o.name ?? o.label ?? o.id;
        if (typeof name === 'string' || typeof name === 'number') return String(name);
    }
    return String(index);
}

/** `labels[i] — labels[j]` */
export function edgeName(labels: unknown[], i: number, j: number): string {
    return `${labelName(labels[i], i)} — ${labelName(labels[j], j)}`;
}

/** Tallest matrix plot; wider cards centre the square matrix. */
const MATRIX_MAX = 560;
const MATRIX_MIN = 160;
const TICK_CHAR_PX = 5.4;
const COLORBAR_ROOM = 64;

export interface MatrixPlot {
    data: Data[];
    layout: Partial<Layout>;
    /** plot height for a container width that makes the matrix square with no band around it */
    heightFor: (width: number) => number;
    /** widest useful plot: past it the capped-height matrix would leave a gap before its colour bar */
    maxWidth: number;
}

/** n×n heatmap, row i at the top; sequential scale, or diverging and centred on 0 for a group difference. */
export function matrixTrace(
    matrix: ArrayLike<number>,
    n: number,
    labels: unknown[],
    diverging: boolean,
    /** a narrow card drops the tick labels (names stay in the hover) so the matrix keeps its room */
    compact = false
): MatrixPlot {
    const z = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => (Number.isFinite(matrix[i * n + j]) ? matrix[i * n + j] : null))
    );
    const names = Array.from({ length: n }, (_, i) => labelName(labels[i], i));
    const ticks = n <= MAX_TICK_LABELS && !compact;
    // every k-th label so the tick text of a small plot does not overlap
    const step = Math.ceil(n / MAX_READABLE_TICKS);
    const shownTicks = ticks ? names.map((_, i) => i).filter((i) => i % step === 0) : [];
    const longest = Math.max(0, ...shownTicks.map((i) => names[i].length)) * TICK_CHAR_PX;
    // room for the row labels (left) and the -45° column labels (bottom), so the matrix can be sized square
    const margin = {
        l: Math.ceil(longest) + (ticks ? 12 : 4),
        r: COLORBAR_ROOM,
        t: 8,
        b: Math.ceil(longest * Math.SQRT1_2) + (ticks ? 16 : 4),
    };
    const axis = {
        tickmode: 'array',
        tickvals: shownTicks,
        ticktext: shownTicks.map((i) => names[i]),
        tickfont: { size: 9 },
        automargin: true,
        showgrid: false,
        showline: false,
        zeroline: false,
        constrain: 'domain',
    };
    const trace = {
        type: 'heatmap',
        z,
        x: names.map((_, i) => i),
        y: names.map((_, i) => i),
        colorscale: diverging ? 'RdBu' : 'Viridis',
        colorbar: { thickness: 12, len: 1, x: 1.01, xanchor: 'left', y: 0.5, yanchor: 'middle', outlinewidth: 0 },
        reversescale: diverging,
        ...(diverging ? { zmid: 0 } : {}),
        hoverongaps: false,
        ...(n <= MAX_HOVER_LABELS
            ? {
                  hovertext: names.map((r) => names.map((c) => `${r} — ${c}`)),
                  hovertemplate: '%{hovertext}: %{z:.4g}<extra></extra>',
              }
            : { hovertemplate: '%{y} — %{x}: %{z:.4g}<extra></extra>' }),
    } as unknown as Data;
    return {
        data: [trace],
        layout: {
            xaxis: { ...axis, side: 'bottom', tickangle: -45, scaleanchor: 'y', constraintoward: 'left' },
            yaxis: { ...axis, autorange: 'reversed', constraintoward: 'top' },
            margin,
        } as Partial<Layout>,
        maxWidth: MATRIX_MAX - margin.t - margin.b + margin.l + margin.r,
        heightFor: (width) =>
            Math.min(MATRIX_MAX, Math.max(MATRIX_MIN, width - margin.l - margin.r + margin.t + margin.b)),
    };
}

interface EdgeOptions {
    highlighted: string | null;
    highlightColor: string;
    edgeLabel: string;
}

/** Violin per group (every subject when the group is small), or a scatter against the numeric split column. */
export function edgeTraces(edge: EdgeResult, options: EdgeOptions): { data: Data[]; layout: Partial<Layout> } {
    const { highlighted, highlightColor, edgeLabel } = options;
    const layout = { yaxis: { title: { text: edgeLabel } } } as Partial<Layout>;
    const data: Data[] = [];
    if (edge.kind === 'numeric') {
        for (const g of edge.groups) {
            const pts = edge.points.filter((p) => p.group === g.group);
            if (!pts.length) continue;
            data.push({
                type: 'scatter',
                mode: 'markers',
                x: pts.map((p) => p.x),
                y: pts.map((p) => p.value),
                customdata: pts.map((p) => p.subject),
                text: pts.map((p) => p.subject),
                marker: {
                    color: pts.map((p) => (p.subject === highlighted ? highlightColor : g.color)),
                    size: pts.map((p) => (p.subject === highlighted ? 12 : 6)),
                },
                hovertemplate: '%{text}<br>%{x}: %{y:.4f}<extra></extra>',
                showlegend: false,
            } as Data);
        }
        return { data, layout };
    }
    const nameOf = new Map<string, string>();
    for (const g of edge.groups) {
        const pts = edge.points.filter((p) => p.group === g.group);
        if (!pts.length) continue;
        const name = `${g.group} (n=${pts.length})`;
        nameOf.set(g.group, name);
        data.push({
            type: 'violin',
            x: pts.map(() => name),
            y: pts.map((p) => p.value),
            customdata: pts.map((p) => p.subject),
            text: pts.map((p) => p.subject),
            name,
            points: pts.length <= 30 ? 'all' : false,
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
    const marked = edge.points.find((p) => p.subject === highlighted);
    if (marked) {
        data.push({
            type: 'scatter',
            mode: 'markers',
            x: [nameOf.get(marked.group)],
            y: [marked.value],
            customdata: [marked.subject],
            name: marked.subject,
            marker: { color: highlightColor, size: 12, symbol: 'diamond' },
            hovertemplate: `${marked.subject}: %{y:.4f}<extra></extra>`,
        } as Data);
    }
    return { data, layout };
}

export interface RankedNode {
    name: string;
    strength: number;
}

/** Nodes by strength, highest first. */
export function rankNodes(strength: number[], labels: unknown[]): RankedNode[] {
    return strength
        .map((s, i) => ({ name: labelName(labels[i], i), strength: s }))
        .sort((a, b) => b.strength - a.strength);
}

/** Ranked dot plot of node strength (row sums of the shown matrix). */
export function strengthTraces(ranked: RankedNode[], color: string): { data: Data[]; layout: Partial<Layout> } {
    return {
        data: [
            {
                type: 'scatter',
                mode: 'markers',
                x: ranked.map((r) => r.strength),
                y: ranked.map((r) => r.name),
                marker: { color, size: 7 },
                hovertemplate: '%{y}<br>strength %{x:.4g}<extra></extra>',
                showlegend: false,
            } as Data,
        ],
        layout: {
            xaxis: { title: { text: 'Node strength (row sum)' } },
            yaxis: { autorange: 'reversed', type: 'category', automargin: true, tickfont: { size: 10 } },
            margin: { l: 12, t: 8 },
        } as Partial<Layout>,
    };
}
