import type { Data, Layout } from 'plotly.js';
import type { ParticipantsPanel } from '../hooks/useParticipantsCard';

/** Height of one participants panel. */
export const PANEL_HEIGHT = 240;

/** Traces and layout of one panel: a histogram for a numeric column, a bar per level for a categorical one. */
export function participantsPanelPlot(panel: ParticipantsPanel): { data: Data[]; layout: Partial<Layout> } {
    const margin = { l: 48, r: 12, t: 12, b: 44 };
    if (panel.kind === 'numeric') {
        return {
            data: [
                {
                    type: 'histogram',
                    x: panel.values,
                    name: panel.column,
                    marker: { color: panel.color },
                    hovertemplate: `${panel.column} %{x}: %{y} subjects<extra></extra>`,
                },
            ] as Data[],
            layout: {
                showlegend: false,
                margin,
                xaxis: { title: { text: `${panel.column} (n=${panel.values.length})`, standoff: 4 } },
                yaxis: { title: { text: 'subjects', standoff: 4 } },
            } as Partial<Layout>,
        };
    }
    const total = panel.levels.reduce((sum, l) => sum + l.count, 0);
    return {
        data: [
            {
                type: 'bar',
                x: panel.levels.map((l) => l.label),
                y: panel.levels.map((l) => l.count),
                marker: { color: panel.levels.map((l) => l.color) },
                hovertemplate: '%{x}: %{y} subjects<extra></extra>',
            },
        ] as Data[],
        layout: {
            showlegend: false,
            margin,
            xaxis: { type: 'category', title: { text: `${panel.column} (n=${total})`, standoff: 4 } },
            yaxis: { title: { text: 'subjects', standoff: 4 } },
        } as Partial<Layout>,
    };
}
