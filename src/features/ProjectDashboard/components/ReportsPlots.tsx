import type { Data, Layout } from 'plotly.js';
import type { ReportCell, ReportGroup } from '../hooks/useReports';

/** Cells per row of the coverage strip; larger projects wrap. */
export const STRIP_WIDTH = 50;

export interface StripPlot {
    data: Data[];
    layout: Partial<Layout>;
    width: number;
    height: number;
}

/** Index of a cell for a clicked heatmap point (column x, row y). */
export const stripIndex = (x: number, y: number, width: number) => y * width + x;

/** Coverage strip: filled cells take their group colour, empty cells the muted colour; wrapped in rows of STRIP_WIDTH. */
export function reportsStrip(cells: ReportCell[], groups: ReportGroup[], emptyColor: string): StripPlot {
    const width = Math.min(STRIP_WIDTH, Math.max(cells.length, 1));
    const rows = Math.max(Math.ceil(cells.length / width), 1);
    const level = new Map(groups.map((g, i) => [g.group, i + 1]));
    const z: (number | null)[][] = [];
    const text: string[][] = [];
    for (let r = 0; r < rows; r++) {
        const row = cells.slice(r * width, (r + 1) * width);
        z.push([
            ...row.map((c) => (c.hasReport ? level.get(c.group) ?? 1 : 0)),
            ...Array(width - row.length).fill(null),
        ]);
        text.push([
            ...row.map((c) => (c.hasReport ? `${c.subject} — ${c.date ?? ''}` : `${c.subject} — no report`)),
            ...Array(width - row.length).fill(''),
        ]);
    }
    const colors = [emptyColor, ...groups.map((g) => g.color)];
    const top = Math.max(colors.length - 1, 1);
    const colorscale = colors.flatMap((c, k): [number, string][] => [
        [k / top, c],
        [Math.min((k + 1) / top, 1), c],
    ]);
    const data: Data[] = [
        {
            type: 'heatmap',
            z,
            text,
            hovertemplate: '%{text}<extra></extra>',
            colorscale,
            zmin: 0,
            zmax: top,
            showscale: false,
            xgap: 1,
            ygap: 1,
            hoverongaps: false,
        } as unknown as Data,
    ];
    const layout: Partial<Layout> = {
        margin: { l: 0, r: 0, t: 0, b: 0 },
        xaxis: { visible: false, fixedrange: true },
        yaxis: { visible: false, autorange: 'reversed', fixedrange: true },
    };
    return { data, layout, width, height: rows * 22 + 10 };
}
