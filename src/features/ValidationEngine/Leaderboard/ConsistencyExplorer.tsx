import { useMemo, useState } from 'react';
import { Box, Button, Collapse, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Batch, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { engineFilterSx, metricDirection, metricLabel } from '@/features/ValidationEngine/enginePresentation';
import { consistencyChartModel, consistencyPoints } from '@/features/ValidationEngine/Leaderboard/consistencyData';
import { usePagedSearch } from '@/lib/usePagedSearch';
import ChartDataTable from '@/ui/ChartDataTable';
import { chartColors } from '@/app/theme';
import ConsistencyChart from './ConsistencyChart';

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
    const points = useMemo(() => consistencyPoints(rows, group, metric), [rows, group, metric]);
    const model = consistencyChartModel(points, selectedIds);
    const { selected, distributionAvailable } = model;
    const distribution = distributionAvailable && view === 'distribution';
    const { search, setSearch, setPage, matches, shown, currentPage, lastPage } = usePagedSearch(
        points,
        (point) => point.row.team,
        PAGE_SIZE
    );
    const colorFor = (id: string) => colors[Math.max(0, selectedIds.indexOf(id)) % colors.length];
    const label = metricLabel(metric);
    const rowFor = (id: string) => points.find((point) => point.row.id === id)!.row;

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
            <ConsistencyChart
                points={points}
                model={model}
                distribution={distribution}
                label={label}
                axisDirection={metricDirection(metric) === 'lower' ? 'left' : 'right'}
                loading={loading}
                unavailable={unavailable}
                colorFor={colorFor}
                onSelect={onSelect}
                onOpen={onOpen}
            />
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
                            onChange={(event) => setSearch(event.target.value)}
                            sx={{ ...engineFilterSx, width: '100%', mt: 1 }}
                        />
                        <ChartDataTable
                            ariaLabel={`${label} consistency chart data`}
                            nameHeader="Team"
                            emptyText="No matching teams."
                            getCompareLabel={(name) => `Compare ${name}`}
                            rows={shown.map((point) => ({
                                id: point.row.id,
                                name: point.row.team,
                                mean: formatMetric(point.mean),
                                sd: formatMetric(point.sd),
                                n: point.n,
                                checked: selectedIds.includes(point.row.id),
                                checkDisabled: selectedIds.length >= 5 && !selectedIds.includes(point.row.id),
                            }))}
                            onToggle={(id) => onSelect(rowFor(id))}
                            onOpen={(id) => onOpen(rowFor(id))}
                        />
                        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={0.5}>
                            <Typography variant="caption" color="text.secondary">
                                {matches.length ? currentPage * PAGE_SIZE + 1 : 0}–
                                {Math.min((currentPage + 1) * PAGE_SIZE, matches.length)} of {matches.length}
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
