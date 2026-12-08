import type { Data, Layout } from 'plotly.js';
import type { ProfileTrace, TractMeans, TractProfile } from '../hooks/useTractProfiles';

export const VALUE_SCALE: [number, string][] = [
    [0, '#440154'],
    [0.5, '#21918c'],
    [1, '#fde725'],
];

export function withAlpha(hex: string, alpha: number): string {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function scaleColor(t: number): string {
    const clamped = Math.min(1, Math.max(0, t));
    const hi = VALUE_SCALE.findIndex(([stop]) => stop >= clamped);
    const [t1, c1] = VALUE_SCALE[Math.max(hi, 1)];
    const [t0, c0] = VALUE_SCALE[Math.max(hi, 1) - 1];
    const f = (clamped - t0) / (t1 - t0);
    const a = parseInt(c0.slice(1), 16);
    const b = parseInt(c1.slice(1), 16);
    const ch = (shift: number) => Math.round(((a >> shift) & 255) * (1 - f) + ((b >> shift) & 255) * f);
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

interface ProfileOptions {
    highlighted: string | null;
    highlightColor: string;
    /** axis suffix for subplots: '' or '2', '3', ... */
    axis?: string;
    showLegend?: boolean;
    showColorbar?: boolean;
}

/** Median line with two shaded bands per group, plus individual subject lines. */
export function profileTraces(profile: TractProfile, options: ProfileOptions): Data[] {
    const { highlighted, highlightColor, axis = '', showLegend = true, showColorbar = true } = options;
    const nodes = profile.nodes.length ? profile.nodes : [0];
    const axes = { xaxis: `x${axis}`, yaxis: `y${axis}` };
    const numeric = profile.kind === 'numeric';
    const values = profile.traces.flatMap((t) => t.subjects?.map((s) => s.value) ?? []);
    const finite = values.filter((v): v is number => typeof v === 'number');
    const [min, max] = finite.length ? [Math.min(...finite), Math.max(...finite)] : [0, 1];
    const lines = (
        trace: ProfileTrace,
        pick: (b: ProfileTrace['bands'][number]) => number | null,
        extra: object
    ): Data =>
        ({
            type: 'scatter',
            x: nodes,
            y: trace.bands.map(pick),
            legendgroup: trace.group,
            showlegend: false,
            hoverinfo: 'skip',
            ...axes,
            ...extra,
        }) as Data;
    const out: Data[] = [];
    for (const trace of profile.traces) {
        const individual: Data[] = (trace.subjects ?? []).map((s) => {
            const isHighlighted = s.subject === highlighted;
            const color = isHighlighted
                ? highlightColor
                : numeric && s.value !== undefined
                  ? scaleColor((s.value - min) / (max - min || 1))
                  : withAlpha(trace.color, 0.45);
            return {
                type: 'scatter',
                mode: 'lines+markers',
                x: nodes,
                y: s.values,
                customdata: nodes.map(() => s.subject),
                legendgroup: trace.group,
                showlegend: false,
                line: { color, width: isHighlighted ? 3.5 : 1 },
                marker: { size: isHighlighted ? 5 : 2, color },
                hovertemplate: `${s.subject}<br>node %{x}: %{y:.4f}<extra>${trace.group}</extra>`,
                ...axes,
            } as Data;
        });
        const off = { line: { width: 0 }, mode: 'lines' };
        out.push(
            lines(trace, (b) => b.lo2, off),
            lines(trace, (b) => b.hi2, { ...off, fill: 'tonexty', fillcolor: withAlpha(trace.color, 0.1) }),
            lines(trace, (b) => b.lo1, off),
            lines(trace, (b) => b.hi1, { ...off, fill: 'tonexty', fillcolor: withAlpha(trace.color, 0.22) }),
            ...individual,
            lines(trace, (b) => b.median, {
                mode: profile.nodes.length ? 'lines' : 'markers',
                marker: { color: trace.color, size: 7 },
                line: { color: trace.color, width: 3 },
                name: `${trace.group} (n=${Math.max(0, ...trace.bands.map((b) => b.n))})`,
                showlegend: showLegend,
                hoverinfo: 'x+y',
            })
        );
    }
    if (numeric && showColorbar && finite.length) {
        out.push({
            type: 'scatter',
            mode: 'markers',
            x: [null],
            y: [null],
            showlegend: false,
            hoverinfo: 'skip',
            marker: { color: [min, max], cmin: min, cmax: max, colorscale: VALUE_SCALE, showscale: true },
            ...axes,
        } as Data);
    }
    return out;
}

/** One violin per tract and group (all tracts), or a scatter against the split column (numeric). */
export function tractMeanTraces(
    means: TractMeans,
    options: { highlighted: string | null; highlightColor: string; tract: string }
): { data: Data[]; layout: Partial<Layout> } {
    const { highlighted, highlightColor, tract } = options;
    const tractIndex = Math.max(0, means.tracts.indexOf(tract));
    if (means.kind === 'numeric') {
        const data = means.groups
            .filter((g) => g.points.some((p) => p.value !== undefined))
            .map(
                (g) =>
                    ({
                        type: 'scatter',
                        mode: 'markers',
                        x: g.points.map((p) => p.value),
                        y: g.points.map((p) => p.means[tractIndex]),
                        customdata: g.points.map((p) => p.subject),
                        text: g.points.map((p) => p.subject),
                        marker: {
                            color: g.points.map((p) => (p.subject === highlighted ? highlightColor : g.color)),
                            size: g.points.map((p) => (p.subject === highlighted ? 11 : 6)),
                        },
                        hovertemplate: '%{text}<br>%{x}: %{y:.4f}<extra></extra>',
                        showlegend: false,
                    }) as Data
            );
        return { data, layout: { yaxis: { title: { text: `${tract} mean` } } } };
    }
    const data: Data[] = [];
    for (const g of means.groups) {
        const rows = g.points.flatMap((p) => means.tracts.map((t, i) => ({ t, y: p.means[i], subject: p.subject })));
        data.push({
            type: 'violin',
            x: rows.map((r) => r.t),
            y: rows.map((r) => r.y),
            customdata: rows.map((r) => r.subject),
            text: rows.map((r) => r.subject),
            name: `${g.group} (n=${g.points.length})`,
            legendgroup: g.group,
            points: g.showPoints ? 'all' : false,
            box: { visible: true },
            meanline: { visible: false },
            spanmode: 'hard',
            line: { color: g.color },
            fillcolor: withAlpha(g.color, 0.25),
            marker: { color: g.color, size: 4 },
            jitter: 0.4,
            pointpos: 0,
            hovertemplate: '%{text}<br>%{x}: %{y:.4f}<extra></extra>',
        } as Data);
    }
    const marked = means.groups.flatMap((g) => g.points).filter((p) => p.subject === highlighted);
    if (marked.length) {
        data.push({
            type: 'scatter',
            mode: 'markers',
            x: means.tracts,
            y: marked[0].means,
            customdata: means.tracts.map(() => marked[0].subject),
            name: marked[0].subject,
            marker: { color: highlightColor, size: 10, symbol: 'diamond' },
            hovertemplate: `${marked[0].subject}<br>%{x}: %{y:.4f}<extra></extra>`,
        } as Data);
    }
    return { data, layout: { violinmode: 'group', xaxis: { tickangle: -45, automargin: true } } as Partial<Layout> };
}
