import { useMemo, useState } from 'react';
import {
    Box,
    Button,
    Checkbox,
    Collapse,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Tooltip,
    Typography,
} from '@mui/material';
import { ScatterChart, ScatterSeries } from '@mui/x-charts/ScatterChart';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Batch, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { engineFilterSx, metricDirection, metricLabel } from '@/domains/validation/enginePresentation';
import { consistencyPoints, teamMeanBins } from '@/domains/validation/consistencyData';
import { chartColors } from '@/app/theme';

const colors = chartColors;
const PAGE_SIZE = 10;

export default function ConsistencyExplorer({
    rows,
    group,
    metric,
    selectedIds,
    onSelect,
    onOpen,
    loading,
    unavailable,
}: {
    rows: Batch[];
    group: MetricGroup;
    metric: string;
    selectedIds: string[];
    onSelect: (batch: Batch) => void;
    onOpen: (batch: Batch) => void;
    loading: boolean;
    unavailable: boolean;
}) {
    const [view, setView] = useState<'scatter' | 'distribution'>('scatter');
    const [showData, setShowData] = useState(false);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const points = useMemo(() => consistencyPoints(rows, group, metric), [rows, group, metric]);
    const plotted = points.filter((point) => point.sd !== undefined);
    const selected = points.filter((point) => selectedIds.includes(point.row.id));
    const background = plotted.filter((point) => !selectedIds.includes(point.row.id));
    const distributionAvailable = points.length >= 20;
    const distribution = distributionAvailable && view === 'distribution';
    const bins = teamMeanBins(points);
    const maxBin = Math.max(1, ...bins.map((bin) => bin.count));
    const maxSd = Math.max(0.05, ...plotted.map((point) => point.sd! * 1.15));
    const samePositions = plotted.length - new Set(plotted.map((point) => `${point.mean}:${point.sd}`)).size;
    const searchable = points.filter((point) => point.row.team.toLowerCase().includes(search.toLowerCase().trim()));
    const lastPage = Math.max(0, Math.ceil(searchable.length / PAGE_SIZE) - 1);
    const currentPage = Math.min(page, lastPage);
    const shown = searchable.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
    const colorFor = (id: string) => colors[Math.max(0, selectedIds.indexOf(id)) % colors.length];
    const label = metricLabel(metric);
    const axisDirection = metricDirection(metric) === 'lower' ? 'left' : 'right';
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
        <Box component="section" aria-label="Consistency explorer" sx={{ minWidth: 0 }}>
            <Stack sx={{ minHeight: 64 }}>
                <Box>
                    <Typography
                        component="h3"
                        fontSize=".95rem"
                        fontWeight={650}
                        sx={{ minHeight: 38, display: 'flex', alignItems: 'center' }}
                    >
                        {distribution ? 'Where teams stand' : 'Performance vs. consistency'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                        {label} · {group === 'raw' ? 'Raw' : 'Neighbor-corrected'}
                    </Typography>
                </Box>
            </Stack>
            {loading ? (
                <Skeleton height={260} />
            ) : unavailable || !(distribution ? points.length : plotted.length) ? (
                <Box sx={{ minHeight: 250, display: 'grid', alignContent: 'center', px: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                        {unavailable
                            ? 'Results are unavailable.'
                            : 'Consistency needs an average, a standard deviation, and at least two scored images per team.'}
                    </Typography>
                </Box>
            ) : distribution ? (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                        Teams per score interval · {points.length} scored teams
                    </Typography>
                    <Box
                        role="img"
                        aria-label={`Distribution of ${points.length} team-average ${label} scores in ten equal intervals from 0 to 1`}
                        sx={{
                            height: 180,
                            display: 'grid',
                            gridTemplateColumns: 'repeat(10,minmax(0,1fr))',
                            gap: 0.5,
                            mt: 1,
                        }}
                    >
                        {bins.map((bin, index) => (
                            <Tooltip key={bin.label} title={`${bin.label}: ${bin.count} teams`}>
                                <Box
                                    sx={{
                                        minWidth: 0,
                                        display: 'flex',
                                        justifyContent: 'flex-end',
                                        flexDirection: 'column',
                                    }}
                                >
                                    <Typography fontSize=".68rem" textAlign="center" color="text.secondary">
                                        {bin.count || ''}
                                    </Typography>
                                    <Box
                                        sx={{
                                            bgcolor: 'text.disabled',
                                            height: `${(bin.count / maxBin) * 85}%`,
                                            minHeight: bin.count ? 3 : 0,
                                            borderRadius: '2px 2px 0 0',
                                        }}
                                    />
                                    <Typography sx={{ fontSize: '.62rem', textAlign: 'center', mt: 0.5 }}>
                                        {(index / 10).toFixed(1)}
                                    </Typography>
                                </Box>
                            </Tooltip>
                        ))}
                    </Box>
                    <Box
                        sx={{
                            height: selected.length ? 28 : 8,
                            position: 'relative',
                            mt: 1,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        {selected.map((point) => (
                            <Tooltip key={point.row.id} title={`${point.row.team}: ${formatMetric(point.mean)}`}>
                                <Box
                                    component="button"
                                    type="button"
                                    aria-label={`Inspect ${point.row.team} in score distribution`}
                                    onClick={() => onOpen(point.row)}
                                    sx={{
                                        position: 'absolute',
                                        left: `clamp(7px, ${point.mean * 100}%, calc(100% - 7px))`,
                                        top: -5,
                                        transform: 'translateX(-50%)',
                                        width: 11,
                                        height: 11,
                                        borderRadius: '50%',
                                        border: '2px solid white',
                                        bgcolor: colorFor(point.row.id),
                                        cursor: 'pointer',
                                    }}
                                />
                            </Tooltip>
                        ))}
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                        Each team contributes one mean; this is not a distribution of individual image scores. Intervals
                        include their lower bound; the final interval includes 1.0.
                    </Typography>
                </Box>
            ) : (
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
                        Better averages: {axisDirection}. Lower points vary less, but are not necessarily more accurate.
                        Select a point to pin a team.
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
            )}
            {distributionAvailable && (
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={distribution ? 'distribution' : 'scatter'}
                    aria-label="Consistency visualization"
                    onChange={(_, value: 'scatter' | 'distribution' | null) => value && setView(value)}
                    sx={{
                        '& .MuiToggleButton-root': { py: 0.4, px: 1, fontSize: '.71rem', textTransform: 'none' },
                    }}
                >
                    <ToggleButton value="scatter">Consistency</ToggleButton>
                    <ToggleButton value="distribution">Field distribution</ToggleButton>
                </ToggleButtonGroup>
            )}
            {!loading && !unavailable && selected.length > 0 && (
                <Stack direction="row" flexWrap="wrap" gap={0.5} mt={1} aria-label="Selected consistency teams">
                    {selected.slice(0, 5).map((point) => (
                        <Button
                            key={point.row.id}
                            size="small"
                            onClick={() => onOpen(point.row)}
                            sx={{ maxWidth: '100%', color: 'text.primary', fontSize: '.72rem', py: 0.25, px: 0.75 }}
                        >
                            <Box component="span" aria-hidden="true" sx={{ mr: 0.75, color: colorFor(point.row.id) }}>
                                ●
                            </Box>
                            <Box
                                component="span"
                                sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                            >
                                {point.row.team}
                            </Box>
                        </Button>
                    ))}
                </Stack>
            )}
            {selectedIds.length >= 5 && (
                <Typography variant="caption" display="block" color="text.secondary" mt={1}>
                    Five teams are pinned. Unpin one to select another.
                </Typography>
            )}
            {!loading && !unavailable && points.length > 0 && (
                <>
                    <Button
                        size="small"
                        aria-expanded={showData}
                        aria-controls="consistency-data"
                        onClick={() => setShowData(!showData)}
                        endIcon={showData ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        sx={{ fontSize: '.72rem', px: 0, mt: 0.75 }}
                    >
                        {showData ? 'Hide data' : 'View data'}
                    </Button>
                    <Collapse in={showData} unmountOnExit id="consistency-data">
                        <TextField
                            size="small"
                            label="Find a team in chart data"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(0);
                            }}
                            sx={{ ...engineFilterSx, width: '100%', mt: 1 }}
                        />
                        <TableContainer>
                            <Table
                                size="small"
                                aria-label={`${label} consistency chart data`}
                                sx={{ tableLayout: 'fixed', '& th, & td': { px: 0.5, py: 0.75, fontSize: '.72rem' } }}
                            >
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ width: 32 }}>
                                            <Box
                                                component="span"
                                                sx={{
                                                    position: 'absolute',
                                                    width: 1,
                                                    height: 1,
                                                    overflow: 'hidden',
                                                    clipPath: 'inset(50%)',
                                                }}
                                            >
                                                Compare
                                            </Box>
                                        </TableCell>
                                        <TableCell>Team</TableCell>
                                        <TableCell align="right" sx={{ width: 58 }}>
                                            Mean
                                        </TableCell>
                                        <TableCell align="right" sx={{ width: 58 }}>
                                            SD
                                        </TableCell>
                                        <TableCell align="right" sx={{ width: 30 }}>
                                            n
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {shown.map((point) => (
                                        <TableRow key={point.row.id} selected={selectedIds.includes(point.row.id)}>
                                            <TableCell>
                                                <Checkbox
                                                    size="small"
                                                    checked={selectedIds.includes(point.row.id)}
                                                    disabled={
                                                        selectedIds.length >= 5 && !selectedIds.includes(point.row.id)
                                                    }
                                                    onChange={() => onSelect(point.row)}
                                                    inputProps={{ 'aria-label': `Compare ${point.row.team}` }}
                                                    sx={{ p: 0.25 }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    onClick={() => onOpen(point.row)}
                                                    sx={{
                                                        p: 0,
                                                        minWidth: 0,
                                                        maxWidth: '100%',
                                                        justifyContent: 'flex-start',
                                                        fontSize: '.72rem',
                                                    }}
                                                >
                                                    <Box
                                                        component="span"
                                                        sx={{
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {point.row.team}
                                                    </Box>
                                                </Button>
                                            </TableCell>
                                            <TableCell align="right">{formatMetric(point.mean)}</TableCell>
                                            <TableCell align="right">{formatMetric(point.sd)}</TableCell>
                                            <TableCell align="right">{point.n}</TableCell>
                                        </TableRow>
                                    ))}
                                    {!shown.length && (
                                        <TableRow>
                                            <TableCell colSpan={5}>No matching teams.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={0.5}>
                            <Typography variant="caption" color="text.secondary">
                                {searchable.length ? currentPage * PAGE_SIZE + 1 : 0}–
                                {Math.min((currentPage + 1) * PAGE_SIZE, searchable.length)} of {searchable.length}
                            </Typography>
                            <Stack direction="row">
                                <Button size="small" disabled={!currentPage} onClick={() => setPage(currentPage - 1)}>
                                    Previous
                                </Button>
                                <Button
                                    size="small"
                                    disabled={currentPage >= lastPage}
                                    onClick={() => setPage(currentPage + 1)}
                                >
                                    Next
                                </Button>
                            </Stack>
                        </Stack>
                    </Collapse>
                </>
            )}
        </Box>
    );
}
