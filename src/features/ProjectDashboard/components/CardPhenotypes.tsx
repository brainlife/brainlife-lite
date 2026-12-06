import DashboardCard from '@/features/Hub/components/Card';
import TableChartIcon from '@mui/icons-material/TableChart';
import { Alert, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import type { Data, Layout } from 'plotly.js';
import { useMemo } from 'react';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { type PhenotypePanel, usePhenotypeCard } from '../hooks/usePhenotypeCard';
import DashboardPlot from './DashboardPlot';

const PLOT_HEIGHT = 300;

/** A histogram per split group (overlaid) for a numeric column, grouped bars per level for a categorical one. */
function phenotypePlot(panel: PhenotypePanel): { data: Data[]; layout: Partial<Layout> } {
    const several = panel.series.length > 1;
    const axisTitle = { text: `${panel.column} (n=${panel.n})`, standoff: 4 };
    const data = panel.series.map((series) =>
        panel.kind === 'numeric'
            ? {
                  type: 'histogram',
                  x: series.values,
                  name: series.label,
                  opacity: several ? 0.6 : 1,
                  marker: { color: series.color },
                  hovertemplate: `${series.label} · ${panel.column} %{x}: %{y} subjects<extra></extra>`,
              }
            : {
                  type: 'bar',
                  x: panel.levels,
                  y: series.counts,
                  name: series.label,
                  marker: { color: series.color },
                  hovertemplate: `${series.label} · %{x}: %{y} subjects<extra></extra>`,
              }
    ) as Data[];
    return {
        data,
        layout: {
            showlegend: several,
            barmode: panel.kind === 'numeric' ? 'overlay' : 'group',
            margin: { t: several ? 28 : 12 },
            xaxis: { title: axisTitle, ...(panel.kind === 'categorical' ? { type: 'category' } : {}) },
            yaxis: { title: { text: 'subjects', standoff: 4 } },
        } as Partial<Layout>,
    };
}

/** Phenotype tables of the project: pick a table and a column, see its distribution coloured by split group. */
export default function CardPhenotypes({ projectId, controls }: { projectId: string; controls: DashboardControls }) {
    const { tables, table, setTableId, columns, column, setColumn, panel, isLoading, isError } = usePhenotypeCard(
        projectId,
        controls
    );
    const plot = useMemo(() => (panel ? phenotypePlot(panel) : null), [panel]);

    return (
        <DashboardCard title="Phenotypes" titleIcon={<TableChartIcon fontSize="inherit" />}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ my: 1, flexWrap: 'wrap', rowGap: 1 }}>
                <TextField
                    select
                    size="small"
                    label="Table"
                    value={table?._id ?? ''}
                    onChange={(event) => setTableId(event.target.value)}
                    sx={{ minWidth: 200 }}
                >
                    {tables.map((t) => (
                        <MenuItem key={t._id} value={t._id}>
                            {t.name.replace(/^phenotype\//, '')}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    select
                    size="small"
                    label="Column"
                    value={column ?? ''}
                    onChange={(event) => setColumn(event.target.value)}
                    disabled={columns.length === 0}
                    sx={{ minWidth: 200 }}
                >
                    {columns.map((name) => (
                        <MenuItem key={name} value={name}>
                            {name}
                        </MenuItem>
                    ))}
                </TextField>
                <Typography variant="body2" color="text.secondary">
                    {controls.splitColumn
                        ? `Coloured by ${controls.splitColumn}.`
                        : 'Pick a split column to colour by group.'}
                </Typography>
            </Stack>
            {isLoading ? (
                <Skeleton variant="rounded" height={PLOT_HEIGHT} />
            ) : isError ? (
                <Alert severity="info">Could not load this table.</Alert>
            ) : !plot || panel?.series.length === 0 ? (
                <Alert severity="info">No values to plot for the visible subjects.</Alert>
            ) : (
                <DashboardPlot
                    data={plot.data}
                    layout={plot.layout}
                    height={PLOT_HEIGHT}
                    filename={`phenotype-${table?.name.replace(/\W+/g, '-')}-${column}`}
                />
            )}
            {panel && panel.missing > 0 && (
                <Typography variant="caption" color="text.secondary">
                    Subjects without a numeric value: {panel.missing}
                </Typography>
            )}
        </DashboardCard>
    );
}
