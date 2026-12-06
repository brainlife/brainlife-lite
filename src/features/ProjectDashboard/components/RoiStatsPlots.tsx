import type { Data, Layout } from 'plotly.js';
import type { RankedRoi, RoiGroup } from '../hooks/useRoiStats';
import { withAlpha } from './TractProfilePlots';

export const RANKED_TOP = 40;
const PX_PER_ROI = 18;

export function rankedHeight(count: number): number {
    return Math.max(320, count * PX_PER_ROI + 80);
}

interface Options {
    highlighted: string | null;
    highlightColor: string;
    measure: string;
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
        return { data, layout: { yaxis: { title: { text: measure } } } };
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

/** Ranked dot plot: per-ROI median with ±1 SD (thick) and ±2 SD (thin) whiskers, highest median on top. */
export function rankedTraces(
    ranked: RankedRoi[],
    color: string,
    measure: string
): { data: Data[]; layout: Partial<Layout> } {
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
        marker: { color, size: 7 },
        hovertemplate: '%{y}<br>median %{x:.4f}<extra></extra>',
        showlegend: false,
    } as Data;
    return {
        data: [whisker('lo2', 'hi2', 1), whisker('lo1', 'hi1', 3), dots],
        layout: {
            xaxis: { title: { text: `${measure} median ± 1 / 2 SD` } },
            yaxis: { autorange: 'reversed', type: 'category', automargin: true, tickfont: { size: 10 } },
            margin: { l: 120, r: 10, t: 10, b: 50 },
        } as Partial<Layout>,
    };
}
