import { Box, Skeleton, Typography } from '@mui/material';
import { ScatterChart, ScatterSeries } from '@mui/x-charts/ScatterChart';
import { Batch, formatMetric } from '@/domains/validation/validationEngine';
import type { consistencyChartModel, ConsistencyPoint } from '@/features/ValidationEngine/Leaderboard/consistencyData';
import ScoreHistogram from '@/ui/ScoreHistogram';
import { chartColors } from '@/app/theme';

export default function ConsistencyChart({
    points,
    model,
    distribution,
    label,
    axisDirection,
    loading,
    unavailable,
    colorFor,
    onSelect,
    onOpen,
}: {
    points: ConsistencyPoint[];
    model: ReturnType<typeof consistencyChartModel>;
    distribution: boolean;
    label: string;
    axisDirection: 'left' | 'right';
    loading: boolean;
    unavailable: boolean;
    colorFor: (id: string) => string;
    onSelect: (batch: Batch) => void;
    onOpen: (batch: Batch) => void;
}) {
    const { plotted, selected, background, bins, maxBin, maxSd, samePositions } = model;
    if (loading) return <Skeleton height={260} />;
    if (unavailable || !(distribution ? points.length : plotted.length))
        return (
            <Box sx={{ minHeight: 250, display: 'grid', alignContent: 'center', px: 2 }}>
                <Typography variant="body2" color="text.secondary">
                    {unavailable
                        ? 'Results are unavailable.'
                        : 'Consistency needs an average, a standard deviation, and at least two scored images per team.'}
                </Typography>
            </Box>
        );
    if (distribution)
        return (
            <ScoreHistogram
                bins={bins}
                maxCount={maxBin}
                caption={`Teams per score interval · ${points.length} scored teams`}
                ariaLabel={`Distribution of ${points.length} team-average ${label} scores in ten equal intervals from 0 to 1`}
                getBinTitle={(bin) => `${bin.label}: ${bin.count} teams`}
                footnote="Each team contributes one mean; this is not a distribution of individual image scores. Intervals include their lower bound; the final interval includes 1.0."
                markers={selected.map((point) => ({
                    id: point.row.id,
                    title: `${point.row.team}: ${formatMetric(point.mean)}`,
                    inspectLabel: `Inspect ${point.row.team} in score distribution`,
                    position: point.mean,
                    color: colorFor(point.row.id),
                }))}
                onMarkerClick={(id) => onOpen(points.find((point) => point.row.id === id)!.row)}
            />
        );
    const scoreDescription = (id: string) => {
        const point = points.find((candidate) => candidate.row.id === id);
        return point
            ? `${point.row.team}: mean ${formatMetric(point.mean)}, SD ${formatMetric(point.sd)}, n=${point.n}`
            : '';
    };
    // MUI's scatter spatial index cannot accept an empty series. When every valid
    // point is selected, keep only the populated individual-team series.
    const fieldSeries: ScatterSeries[] = background.length
        ? [
              {
                  id: 'field',
                  label: 'Team',
                  color: chartColors[4],
                  markerSize: 5,
                  data: background.map((point) => ({ id: point.row.id, x: point.mean, y: point.sd! })),
                  valueFormatter: (value) => (value ? scoreDescription(String(value.id)) : ''),
              },
          ]
        : [];

    return (
        <>
            <ScatterChart
                height={275}
                margin={{ top: 24, right: 20, bottom: 0, left: 0 }}
                xAxis={[
                    {
                        min: 0,
                        max: 1,
                        label: `Mean ${label} (0–1)`,
                        height: 45,
                        valueFormatter: (value: number) => value.toFixed(1),
                        tickLabelStyle: { fontSize: 10 },
                        labelStyle: { fontSize: 11 },
                        tickNumber: 5,
                    },
                ]}
                yAxis={[
                    {
                        min: 0,
                        max: maxSd,
                        label: 'Variation (SD)',
                        width: 57,
                        valueFormatter: (value: number) => value.toFixed(2),
                        tickLabelStyle: { fontSize: 10 },
                        labelStyle: { fontSize: 11 },
                        tickNumber: 4,
                    },
                ]}
                series={[
                    ...fieldSeries,
                    ...selected
                        .filter((point) => point.sd !== undefined)
                        .map((point) => ({
                            id: point.row.id,
                            label: point.row.team,
                            color: colorFor(point.row.id),
                            markerSize: 7,
                            data: [{ id: point.row.id, x: point.mean, y: point.sd! }],
                            valueFormatter: () => scoreDescription(point.row.id),
                        })),
                ]}
                onItemClick={(_: unknown, item: { seriesId: string | number; dataIndex: number }) => {
                    const point =
                        item.seriesId === 'field'
                            ? background[item.dataIndex]
                            : selected.find((candidate) => candidate.row.id === item.seriesId);
                    if (point) onSelect(point.row);
                }}
                hideLegend
                skipAnimation
                grid={{ horizontal: true }}
                aria-label={`${label} team means versus standard deviation across images`}
                sx={{ '& .MuiScatter-marker': { cursor: 'pointer' } }}
            />
            <Typography variant="caption" color="text.secondary" display="block">
                Better averages: {axisDirection}. Lower points vary less, but are not necessarily more accurate. Select
                a point to pin a team.
            </Typography>
            {samePositions > 0 && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                    Some teams share the same position. Use View data to select overlapping teams.
                </Typography>
            )}
            {points.length > plotted.length && (
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                    {points.length - plotted.length} scored{' '}
                    {points.length - plotted.length === 1 ? 'team lacks' : 'teams lack'} usable variation data.
                </Typography>
            )}
        </>
    );
}
