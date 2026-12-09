import DashboardCard from '@/features/Hub/components/Card';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import GridOnIcon from '@mui/icons-material/GridOn';
import { Box, Typography } from '@mui/material';
import type { Data, Layout, PlotMouseEvent } from 'plotly.js';
import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { DashboardControls } from '../hooks/useDashboardControls';
import useElementSize from '../hooks/useElementSize';
import useSchemeTheme from '../hooks/useSchemeTheme';
import { sortCoverage } from '../ProjectDashboard.helpers';
import DashboardPlot from './DashboardPlot';

const HIDE_LABELS_ABOVE = 300;
const ROW_PX = 36;
const MIN_LABEL_PX = 12;
const NARROW_CARD = 480;
const coverageHeight = (datatypes: number) => Math.max(240, 120 + datatypes * ROW_PX);
const STATE_LABELS = ['none', 'available', 'exists, not archived'];

export default function CardCoverage({
    projectId,
    summary,
    controls,
}: {
    projectId: string;
    summary: IDashboardSummary;
    controls: DashboardControls;
}) {
    const theme = useSchemeTheme();
    const [cardRef, { width: cardWidth }] = useElementSize<HTMLDivElement>();
    const navigate = useNavigate();
    const { visibleSubjects } = controls;
    const visibleCoverage = useMemo(() => {
        const visible = new Set(visibleSubjects(summary.coverage.subjects));
        const keptRows = summary.coverage.subjects.flatMap((subject, i) => (visible.has(subject) ? [i] : []));
        return {
            ...summary.coverage,
            subjects: keptRows.map((i) => summary.coverage.subjects[i]),
            cells: keptRows.map((i) => summary.coverage.cells[i]),
        };
    }, [summary.coverage, visibleSubjects]);
    const sorted = useMemo(() => sortCoverage(visibleCoverage), [visibleCoverage]);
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
                x: sorted.subjects,
                y: sorted.datatype_ids,
                z: sorted.datatype_ids.map((_, j) => sorted.cells.map((row) => row[j])),
                zmin: 0,
                zmax: 2,
                showscale: false,
                xgap: visibleCoverage.subjects.length > HIDE_LABELS_ABOVE ? 0 : 1,
                ygap: 1,
                colorscale: [
                    [0, none],
                    [1 / 3, none],
                    [1 / 3, available],
                    [2 / 3, available],
                    [2 / 3, notArchived],
                    [1, notArchived],
                ],
                hovertemplate: '%{x}<br>%{customdata}<extra></extra>',
                customdata: sorted.datatype_ids.map((_, j) =>
                    sorted.cells.map((row) => `${labels[j]}: ${STATE_LABELS[row[j]] ?? STATE_LABELS[0]}`)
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
        [sorted, labels, visibleCoverage.subjects.length, available, notArchived, theme.palette.divider]
    );

    const heatmapLayout = useMemo<Partial<Layout>>(
        () => ({
            xaxis: {
                type: 'category',
                title: { text: 'Subjects', standoff: 4 },
                showticklabels:
                    visibleCoverage.subjects.length <= HIDE_LABELS_ABOVE &&
                    cardWidth / visibleCoverage.subjects.length >= MIN_LABEL_PX,
                tickfont: { size: 9 },
                automargin: true,
            },
            yaxis: {
                tickvals: sorted.datatype_ids,
                ticktext: labels,
                showticklabels: cardWidth >= NARROW_CARD,
                autorange: 'reversed',
                automargin: true,
            },
            margin: { l: cardWidth >= NARROW_CARD ? 48 : 8, r: 12, t: 28, b: 44 },
        }),
        [sorted, labels, visibleCoverage.subjects.length, cardWidth]
    );

    const bars = useMemo<Data[]>(() => {
        const count = (id: string, state: number) => {
            const j = visibleCoverage.datatype_ids.indexOf(id);
            return visibleCoverage.cells.filter((row) => row[j] === state).length;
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
    }, [visibleCoverage, sorted.datatype_ids, available, notArchived]);

    const barsLayout = useMemo<Partial<Layout>>(
        () => ({
            barmode: 'stack',
            showlegend: false,
            xaxis: { title: { text: 'Subjects', standoff: 4 } },
            yaxis: { tickvals: sorted.datatype_ids, ticktext: labels, autorange: 'reversed', automargin: true },
            margin: { l: 48, r: 12, t: 28, b: 44 },
        }),
        [sorted.datatype_ids, labels]
    );

    return (
        <DashboardCard title="Coverage" titleIcon={<GridOnIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                Which subjects have which derivatives. Click a row or bar to open that datatype in the Data tab.
            </Typography>
            <Box
                ref={cardRef}
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
                    gap: 1,
                }}
            >
                <Box sx={{ display: 'flex', minWidth: 0 }}>
                    <DashboardPlot
                        data={heatmap}
                        layout={heatmapLayout}
                        onClick={handleOpenDatatype}
                        height={coverageHeight(sorted.datatype_ids.length)}
                        filename="coverage"
                    />
                </Box>
                <Box sx={{ display: 'flex', minWidth: 0 }}>
                    <DashboardPlot
                        data={bars}
                        layout={barsLayout}
                        onClick={handleOpenDatatype}
                        height={coverageHeight(sorted.datatype_ids.length)}
                        filename="coverage-subjects-per-datatype"
                    />
                </Box>
            </Box>
        </DashboardCard>
    );
}
