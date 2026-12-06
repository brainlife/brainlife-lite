import type { Data, Layout } from 'plotly.js';
import type { ParticipantsPanel } from '../hooks/useParticipantsCard';

const COLUMNS_PER_ROW = 2;

const suffix = (k: number) => (k === 0 ? '' : String(k + 1));

function traces(panel: ParticipantsPanel, k: number, legend: boolean): Data[] {
    const axes = { xaxis: `x${suffix(k)}`, yaxis: `y${suffix(k)}` };
    if (panel.kind === 'numeric') {
        return [
            {
                type: 'histogram',
                x: panel.values,
                name: `${panel.column} (${panel.values.length})`,
                marker: { color: panel.color },
                showlegend: legend,
                ...axes,
            },
        ] as Data[];
    }
    return panel.levels.map(
        (l) =>
            ({
                type: 'bar',
                x: [l.label],
                y: [l.count],
                name: `${l.label} (${l.count})`,
                marker: { color: l.color },
                showlegend: legend,
                ...axes,
            }) as Data
    );
}

/** Traces and layout for one or several panels (plotly `layout.grid` small multiples). */
export function participantsPlot(panels: ParticipantsPanel[]): { data: Data[]; layout: Partial<Layout> } {
    const multiple = panels.length > 1;
    const data = panels.flatMap((p, k) => traces(p, k, !multiple));
    const layout: Record<string, unknown> = {
        barmode: 'group',
        showlegend: !multiple,
        margin: { l: 50, r: 10, t: multiple ? 30 : 10, b: 50 },
    };
    panels.forEach((p, k) => {
        const categorical = p.kind === 'categorical';
        layout[`xaxis${suffix(k)}`] = {
            title: { text: p.column },
            automargin: true,
            ...(categorical ? { type: 'category' } : {}),
        };
        // inner subplots of a grid do not make room for a title: only the first column carries it
        layout[`yaxis${suffix(k)}`] = {
            automargin: true,
            ...(k % COLUMNS_PER_ROW === 0 ? { title: { text: 'subjects' } } : {}),
        };
    });
    if (multiple)
        layout.grid = {
            rows: Math.ceil(panels.length / COLUMNS_PER_ROW),
            columns: COLUMNS_PER_ROW,
            pattern: 'independent',
            xgap: 0.2,
            ygap: 0.4,
        };
    return { data, layout: layout as Partial<Layout> };
}

export const participantsHeight = (n: number) => (n > 1 ? 280 * Math.ceil(n / COLUMNS_PER_ROW) : 340);
