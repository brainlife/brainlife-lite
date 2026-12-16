import { useState } from 'react';
import {
    Box,
    Button,
    ButtonBase,
    Chip,
    Skeleton,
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
import { metricLabel, metricTabsSx, rankedBatches, scoreValue } from '@/domains/validation/enginePresentation';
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
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [view, setView] = useState('distribution');
    const eligible = rows.filter((row) => row.comparisonKey && !row.leaderboardHidden && row.status === 'complete');
    const selected = scopeRows.filter(
        (row) => !row.leaderboardHidden && row.status === 'complete' && selectedIds.includes(row.id)
    );
    const validSelectedIds = selected.map((row) => row.id);
    const select = (row: Batch) =>
        setSelectedIds((ids) =>
            ids.includes(row.id)
                ? ids.filter((id) => id !== row.id)
                : validSelectedIds.length < 5
                  ? [...validSelectedIds, row.id]
                  : ids
        );
    const counts = eligible.map((row) => row.fileCount).filter((n) => n > 0);
    const imageCount = counts.length
        ? Math.min(...counts) === Math.max(...counts)
            ? String(counts[0])
            : `${Math.min(...counts)}–${Math.max(...counts)}`
        : '—';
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
            <Box
                component="section"
                aria-label="Choose a metric"
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' },
                    gap: 1,
                    mb: 2,
                }}
            >
                {Object.entries(descriptions).map(([key, description]) => {
                    const best = rankedBatches(eligible, group, key)[0];
                    const value = scoreValue(best?.summary?.[group]?.[key]);
                    const ties =
                        value === undefined
                            ? 0
                            : eligible.filter((row) => scoreValue(row.summary?.[group]?.[key]) === value).length;
                    return (
                        <ButtonBase
                            key={key}
                            onClick={() => onMetricChange(key)}
                            aria-label={`Rank by ${metricLabel(key)}`}
                            aria-pressed={metric === key}
                            sx={{
                                display: 'block',
                                textAlign: 'left',
                                minWidth: 0,
                                p: 1.5,
                                backgroundColor: metric === key ? 'surfaceMutedHover' : 'surfaceMuted',
                                borderRadius: 2,
                                border: metric === key ? '1px solid' : 'none',
                                borderColor: metric === key ? 'primary.main' : 'transparent',
                                '&.Mui-focusVisible': {
                                    outline: '2px solid var(--mui-palette-primary-main)',
                                    outlineOffset: 2,
                                },
                                '&:hover': { bgcolor: 'action.hover' },
                            }}
                        >
                            <Typography fontSize=".82rem" fontWeight={650}>
                                {metricLabel(key)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ minHeight: 35 }}>
                                {description}
                            </Typography>
                            {loading ? (
                                <Skeleton width={75} height={28} />
                            ) : (
                                <Typography
                                    fontSize="1.2rem"
                                    fontWeight={650}
                                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                                >
                                    {unavailable ? '—' : formatMetric(value)}{' '}
                                    <Box
                                        component="span"
                                        sx={{ fontSize: '.68rem', color: 'text.secondary', fontWeight: 400 }}
                                    >
                                        best mean
                                    </Box>
                                </Typography>
                            )}
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                noWrap
                                title={best?.team}
                            >
                                {value !== undefined && !unavailable
                                    ? `${best.team}${ties > 1 ? ` · ${ties} teams tied` : ''}`
                                    : 'No score yet'}
                            </Typography>
                        </ButtonBase>
                    );
                })}
            </Box>
            {metric === 'accuracy' && (
                <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                    Accuracy includes background voxels. High accuracy alone may hide missed target structures; inspect
                    Dice and recall too.
                </Typography>
            )}
            <Tabs
                value={view}
                onChange={(_, v) => setView(v)}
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
                            onSelect={select}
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
                        onSelect={select}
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
                            <Button size="small" onClick={() => setSelectedIds([])}>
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
                                    onDelete={() => select(row)}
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
