import DashboardCard from '@/features/Hub/components/Card';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import GridOnIcon from '@mui/icons-material/GridOn';
import { Typography } from '@mui/material';
import type { Data, Layout, PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useSchemeTheme from '../hooks/useSchemeTheme';
import { sortCoverage } from '../ProjectDashboard.helpers';
import DashboardPlot from './DashboardPlot';

const HIDE_LABELS_ABOVE = 300;
const STATE_LABELS = ['none', 'available', 'exists, not archived'];

export default function CardCoverage({ projectId, summary }: { projectId: string; summary: IDashboardSummary }) {
    const theme = useSchemeTheme();
    const navigate = useNavigate();
    const sorted = useMemo(() => sortCoverage(summary.coverage), [summary.coverage]);
    const names = useMemo(() => new Map(summary.datatypes.map((d) => [d.datatype_id, d.name])), [summary.datatypes]);
    const labels = useMemo(() => sorted.datatype_ids.map((id) => names.get(id) ?? id), [sorted.datatype_ids, names]);

    const none = 'rgba(0,0,0,0)';
    const available = theme.palette.primary.main;
    const notArchived = theme.palette.warning.light;

    const handleOpenDatatype = useCallback(
        (e: Readonly<PlotMouseEvent>) => {
            const point = e.points[0] as unknown as { x?: unknown; y?: unknown } | undefined;
            const id = [point?.x, point?.y].find((v) => typeof v === 'string' && names.has(v)) as string | undefined;
            navigate(buildDataPath(projectId, id ? { datatype: id } : {}));
        },
        [navigate, names, projectId]
    );

    const heatmap = useMemo<Data[]>(
        () => [
            {
                type: 'heatmap',
                x: sorted.datatype_ids,
                y: sorted.subjects,
                z: sorted.cells,
                zmin: 0,
                zmax: 2,
                showscale: false,
                xgap: 1,
                ygap: summary.coverage.subjects.length > HIDE_LABELS_ABOVE ? 0 : 1,
                colorscale: [
                    [0, none],
                    [1 / 3, none],
                    [1 / 3, available],
                    [2 / 3, available],
                    [2 / 3, notArchived],
                    [1, notArchived],
                ],
                hovertemplate: '%{y}<br>%{customdata}<extra></extra>',
                customdata: sorted.cells.map((row) =>
                    row.map((c, j) => `${labels[j]}: ${STATE_LABELS[c] ?? STATE_LABELS[0]}`)
                ),
            } as Data,
            ...(
                [
                    ['Available', available],
                    ['Exists, not archived', notArchived],
                    ['None', theme.palette.divider],
                ] as const
            ).map(
                ([name, color]) =>
                    ({
                        type: 'scatter',
                        mode: 'markers',
                        x: [null],
                        y: [null],
                        name,
                        marker: { symbol: 'square', size: 10, color },
                    }) as Data
            ),
        ],
        [sorted, labels, summary.coverage.subjects.length, available, notArchived, theme.palette.divider]
    );

    const heatmapLayout = useMemo<Partial<Layout>>(
        () => ({
            xaxis: { tickvals: sorted.datatype_ids, ticktext: labels, tickangle: -45, automargin: true },
            yaxis: {
                type: 'category',
                autorange: 'reversed',
                showticklabels: summary.coverage.subjects.length <= HIDE_LABELS_ABOVE,
                automargin: true,
            },
            legend: { orientation: 'h', yref: 'container', y: 1, yanchor: 'top' },
            margin: { l: 60, r: 10, t: 70, b: 10 },
        }),
        [sorted, labels, summary.coverage.subjects.length]
    );

    const bars = useMemo<Data[]>(() => {
        const count = (id: string, state: number) => {
            const j = summary.coverage.datatype_ids.indexOf(id);
            return summary.coverage.cells.filter((row) => row[j] === state).length;
        };
        return [
            ['Available', 1, available],
            ['Exists, not archived', 2, notArchived],
        ].map(
            ([name, state, color]) =>
                ({
                    type: 'bar',
                    orientation: 'h',
                    name,
                    y: sorted.datatype_ids,
                    x: sorted.datatype_ids.map((id) => count(id, state as number)),
                    marker: { color },
                    hovertemplate: '%{x} subjects<extra>' + name + '</extra>',
                }) as Data
        );
    }, [summary.coverage, sorted.datatype_ids, available, notArchived]);

    const barsLayout = useMemo<Partial<Layout>>(
        () => ({
            barmode: 'stack',
            showlegend: false,
            xaxis: { title: { text: 'Subjects' } },
            yaxis: { tickvals: sorted.datatype_ids, ticktext: labels, autorange: 'reversed', automargin: true },
            margin: { l: 60, r: 10, t: 10, b: 40 },
        }),
        [sorted.datatype_ids, labels]
    );

    return (
        <DashboardCard title="Coverage" titleIcon={<GridOnIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                Which subjects have which derivatives. Click a column or bar to open it in the Data tab.
            </Typography>
            <DashboardPlot
                data={heatmap}
                layout={heatmapLayout}
                onClick={handleOpenDatatype}
                height={420}
                filename="coverage"
            />
            <DashboardPlot
                data={bars}
                layout={barsLayout}
                onClick={handleOpenDatatype}
                height={Math.max(160, 40 + 28 * sorted.datatype_ids.length)}
                filename="coverage-subjects-per-datatype"
            />
        </DashboardCard>
    );
}
