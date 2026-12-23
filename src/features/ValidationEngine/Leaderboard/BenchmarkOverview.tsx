import { useState } from 'react';
import {
    Box,
    Button,
    Chip,
    Stack,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { Batch, formatMetric, METRICS, MetricGroup } from '@/domains/validation/validationEngine';
import { metricLabel, metricTabsSx, scoreValue } from '@/features/ValidationEngine/enginePresentation';
import { bestScoreSummary, imageCountLabel } from '@/features/ValidationEngine/Leaderboard/benchmarkComparison.helpers';
import { useBenchmarkSelection } from '@/features/ValidationEngine/Leaderboard/useBenchmarkSelection';
import MetricCardGrid from '@/ui/MetricCardGrid';
import ConsistencyExplorer from './ConsistencyExplorer';
import BenchmarkHistory from './BenchmarkHistory';
import ScoreDistributions from './ScoreDistributions';
import BenchmarkHeatmap from './BenchmarkHeatmap';

const descriptions: Record<string, string> = {
    dice: 'Segmentation overlap',
    precision: 'Correctness of positive predictions',
    recall: 'Detection of target structures',
    accuracy: 'Agreement across all voxels',
};
export default function BenchmarkOverview({
    rows,
    scopeRows,
    group,
    metric,
    loading,
    unavailable,
    onOpen,
    onMetricChange,
    comparisonKey,
    search,
}: {
    rows: Batch[];
    scopeRows: Batch[];
    group: MetricGroup;
    metric: string;
    loading: boolean;
    unavailable: boolean;
    onOpen: (batch: Batch) => void;
    onMetricChange: (metric: string) => void;
    comparisonKey: string;
    search: string;
}) {
    const [view, setView] = useState('distribution');
    const { eligible, selected, validSelectedIds, handleTeamPinToggle, clearSelection } = useBenchmarkSelection(
        rows,
        scopeRows
    );
    const imageCount = imageCountLabel(eligible);
    return (
        <>
            <Stack
                direction="row"
                flexWrap="wrap"
                gap={2}
                sx={{ borderTop: '1px solid', borderColor: 'divider', py: 1.5 }}
            >
                <Typography variant="caption" color="text.secondary">
                    {unavailable || loading ? '—' : eligible.length} matching teams
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {imageCount} images per complete submission
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    One comparison set · Equal image weighting
                </Typography>
            </Stack>
            <MetricCardGrid
                ariaLabel="Choose a metric"
                loading={loading}
                valueNote="best mean"
                onSelect={onMetricChange}
                cards={Object.entries(descriptions).map(([key, description]) => {
                    const { best, value, ties } = bestScoreSummary(eligible, group, key);
                    return {
                        id: key,
                        title: metricLabel(key),
                        description,
                        ariaLabel: `Rank by ${metricLabel(key)}`,
                        valueText: unavailable ? '—' : formatMetric(value),
                        captionText:
                            value !== undefined && !unavailable
                                ? `${best.team}${ties > 1 ? ` · ${ties} teams tied` : ''}`
                                : 'No score yet',
                        captionTitle: best?.team,
                        active: metric === key,
                    };
                })}
            />
            {metric === 'accuracy' && (
                <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                    Accuracy includes background voxels. High accuracy alone may hide missed target structures; inspect
                    Dice and recall too.
                </Typography>
            )}
            <Tabs
                value={view}
                onChange={(_, v: string) => setView(v)}
                aria-label="Results view"
                variant="scrollable"
                scrollButtons="auto"
                sx={{ ...metricTabsSx, mb: 1.5 }}
            >
                <Tab label="Score distributions" value="distribution" />
                <Tab label="Progress over time" value="history" disabled={!comparisonKey} />
            </Tabs>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1.65fr) minmax(0,1fr)' },
                    gap: 3,
                    mb: 3,
                }}
            >
                <Box minWidth={0}>
                    {view === 'distribution' ? (
                        <ScoreDistributions
                            rows={eligible}
                            selected={selected}
                            comparisonKey={comparisonKey}
                            group={group}
                            metric={metric}
                            onOpen={onOpen}
                            onSelect={handleTeamPinToggle}
                        />
                    ) : (
                        <BenchmarkHistory
                            comparisonKey={comparisonKey}
                            group={group}
                            metric={metric}
                            search={search}
                            onOpen={onOpen}
                        />
                    )}
                </Box>
                <Box
                    sx={{
                        minWidth: 0,
                        pl: { lg: 3 },
                        borderLeftWidth: { xs: 0, lg: 1 },
                        borderLeftStyle: 'solid',
                        borderColor: 'divider',
                    }}
                >
                    <ConsistencyExplorer
                        rows={eligible}
                        group={group}
                        metric={metric}
                        selectedIds={validSelectedIds}
                        onSelect={handleTeamPinToggle}
                        onOpen={onOpen}
                        loading={loading}
                        unavailable={unavailable}
                    />
                </Box>
            </Box>
            <BenchmarkHeatmap
                rows={eligible}
                selected={selected}
                comparisonKey={comparisonKey}
                group={group}
                metric={metric}
                onOpen={onOpen}
            />
            {!!selected.length && (
                <Box
                    component="section"
                    aria-label="Selected team comparison"
                    sx={{ py: 2, mb: 2, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}
                >
                    <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography component="h3" fontSize=".9rem" fontWeight={650}>
                            Compare selected teams
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {selected.length}/5 pinned
                        </Typography>
                        {!!selected.length && (
                            <Button size="small" onClick={clearSelection}>
                                Clear selection
                            </Button>
                        )}
                    </Stack>
                    <>
                        <Stack direction="row" flexWrap="wrap" gap={1} my={1}>
                            {selected.map((row) => (
                                <Chip
                                    key={row.id}
                                    label={row.team}
                                    size="small"
                                    onClick={() => onOpen(row)}
                                    onDelete={() => handleTeamPinToggle(row)}
                                    sx={{ maxWidth: '100%' }}
                                />
                            ))}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            {group === 'raw' ? 'Raw' : 'Neighbor-corrected'} means · Selected teams stay pinned while
                            you search · 0–1, higher is better
                        </Typography>
                        <Box
                            sx={{ overflowX: 'auto', mt: 1 }}
                            tabIndex={0}
                            role="region"
                            aria-label="Scrollable selected team metrics"
                        >
                            <Table
                                size="small"
                                aria-label="Selected team metric comparison"
                                sx={{ minWidth: 560, '& td, & th': { p: 0.75, fontSize: '.73rem' } }}
                            >
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Team</TableCell>
                                        {METRICS.map((key) => (
                                            <TableCell key={key} align="right">
                                                {metricLabel(key)}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {selected.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell>
                                                <Button
                                                    size="small"
                                                    onClick={() => onOpen(row)}
                                                    sx={{ textAlign: 'left', fontSize: '.75rem' }}
                                                >
                                                    {row.team}
                                                </Button>
                                            </TableCell>
                                            {METRICS.map((key) => (
                                                <TableCell
                                                    key={key}
                                                    align="right"
                                                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                                                >
                                                    {formatMetric(scoreValue(row.summary?.[group]?.[key]))}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>
                    </>
                </Box>
            )}
        </>
    );
}
