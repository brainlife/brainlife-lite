import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Pagination,
    Skeleton,
    Stack,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useAuth } from '@/app/AuthContext';
import { Batch, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { metricLabel } from '@/features/ValidationEngine/enginePresentation';
import { distributionChartRows } from '@/features/ValidationEngine/Leaderboard/distributionData';
import { useTeamDistributions } from '@/features/ValidationEngine/Leaderboard/useTeamDistributions';
import { useElementWidth } from '@/lib/useElementWidth';
import DotBoxPlot from '@/ui/DotBoxPlot';
import InfoDialog from '@/ui/InfoDialog';
import PinnableColumnLabels from '@/ui/PinnableColumnLabels';
import { appPrimary, brandColors } from '@/app/theme';

const distributionGuideParagraphs = [
    'Each dot is one image’s score. Every image has equal weight. The diamond shows their mean; the line inside the box shows their median.',
    'The box contains the middle 50% of scores. Whiskers reach the outer scores within 1.5 times that box’s range. Hollow dots mark scores beyond the whiskers.',
    'Whiskers show spread, not standard deviation or confidence intervals. The leaderboard ranks by mean; the diamond matches it when the same image scores are available.',
    'Missing scores are omitted, never replaced with zero. With fewer than four scores, only dots and the mean are shown. Use the pin buttons to compare up to five teams.',
];

export default function ScoreDistributions({
    rows,
    selected,
    comparisonKey,
    group,
    metric,
    onOpen,
    onSelect,
}: {
    rows: Batch[];
    selected: Batch[];
    comparisonKey: string;
    group: MetricGroup;
    metric: string;
    onOpen: (batch: Batch) => void;
    onSelect: (batch: Batch) => void;
}) {
    const { auth } = useAuth();
    const narrow = useMediaQuery('(max-width:600px)');
    const [showData, setShowData] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const pageSize = narrow ? 3 : 5;
    const { pinnedOnly, setPinnedOnly, setPage, source, pages, currentPage, visible, query } = useTeamDistributions({
        rows,
        selected,
        comparisonKey,
        pageSize,
        userId: auth.payload.sub,
    });
    const { ref: holder, width } = useElementWidth<HTMLDivElement>();
    const chartRows = distributionChartRows(visible, query.data, group, metric);
    const color = `var(--distribution-${group === 'raw' ? 'raw' : 'corrected'})`;
    const label = metricLabel(metric);
    const findTeam = (id: string) => visible.find((row) => row.id === id)!;
    return (
        <Box
            component="section"
            aria-label="Score distributions"
            ref={holder}
            minWidth={0}
            sx={(theme) => ({
                fontFamily: theme.typography.fontFamily,
                '--distribution-raw': appPrimary,
                '--distribution-corrected': brandColors.teal,
                ...theme.applyStyles('dark', {
                    '--distribution-raw': '#96c4f5',
                    '--distribution-corrected': '#5fd4c4',
                }),
            })}
        >
            <Box sx={{ minHeight: 64 }}>
                <Stack
                    direction="row"
                    gap={1}
                    alignItems="center"
                    justifyContent="space-between"
                    flexWrap="wrap"
                    sx={{ minHeight: 38 }}
                >
                    <Typography
                        component="h3"
                        fontSize=".95rem"
                        fontWeight={650}
                        sx={{ minHeight: 38, display: 'flex', alignItems: 'center' }}
                    >
                        How do scores vary across images?
                    </Typography>
                    {!!selected.length && (
                        <FormControlLabel
                            sx={{ mr: 0, my: 0 }}
                            control={
                                <Checkbox
                                    size="small"
                                    checked={pinnedOnly}
                                    onChange={(_, value) => setPinnedOnly(value)}
                                />
                            }
                            label={<Typography variant="caption">Pinned teams only</Typography>}
                        />
                    )}
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block">
                    {label} · {group === 'raw' ? 'Raw' : 'Neighbor-corrected'} · One dot per image
                </Typography>
            </Box>
            {!source.length ? (
                <Typography variant="body2" color="text.secondary" py={4}>
                    No eligible teams match these filters.
                </Typography>
            ) : query.isError ? (
                <Alert
                    severity="info"
                    sx={{ my: 2 }}
                    action={
                        <Button size="small" onClick={() => void query.refetch()}>
                            Retry
                        </Button>
                    }
                >
                    Per-image scores are unavailable. This view requires the warehouse distributions API. The
                    leaderboard and history remain available.
                </Alert>
            ) : query.isPending ? (
                <Skeleton variant="rectangular" height={300} sx={{ my: 2 }} />
            ) : (
                <>
                    {width > 0 && (
                        <DotBoxPlot
                            width={width}
                            color={color}
                            axisLabel={`${label} (0–1)`}
                            ariaLabel={`${label} distributions across images by team`}
                            description={`${label} by team: mean diamonds, median lines, middle 50%, Tukey whiskers, and individual image scores`}
                            columns={chartRows.map(({ row, data, labels, matchesSummary }) => ({
                                id: row.id,
                                stats: data,
                                meanTitle: data
                                    ? `${row.team} · Mean of plotted images: ${formatMetric(data.mean)} · n=${data.n}${matchesSummary ? ' · Matches leaderboard at displayed precision' : ' · Differs from leaderboard summary or case count'}`
                                    : '',
                                dotTitle: (point, outlier) =>
                                    `${row.team} · ${labels.get(point.caseId)?.label}: ${formatMetric(point.value)}${outlier ? ' · Outlier' : ''}`,
                            }))}
                        />
                    )}
                    <PinnableColumnLabels
                        columns={chartRows.map(({ row, data, expected }) => {
                            const pinned = selected.some((item) => item.id === row.id);
                            return {
                                id: row.id,
                                name: row.team,
                                caption: `n=${data?.n || 0}/${expected}`,
                                inspectLabel: `Inspect ${row.team} distribution result`,
                                pinned,
                                limitReached: !pinned && selected.length >= 5,
                            };
                        })}
                        limitReachedTooltip="Unpin a team to compare another (maximum 5)"
                        unpinTooltip="Unpin team"
                        pinTooltip="Pin team for comparison"
                        getPinAriaLabel={(name, pinned) => `${pinned ? 'Unpin' : 'Pin'} ${name} for comparison`}
                        onInspect={(id) => onOpen(findTeam(id))}
                        onPinToggle={(id) => onSelect(findTeam(id))}
                    />
                    <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">
                            {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, source.length)} of{' '}
                            {source.length} teams ·{' '}
                            {pinnedOnly && selected.length ? 'Pinned selection' : 'Leaderboard order'}
                        </Typography>
                        {pages > 1 && (
                            <Pagination
                                count={pages}
                                page={currentPage}
                                onChange={(_, value) => setPage(value)}
                                size="small"
                                siblingCount={0}
                                boundaryCount={1}
                                aria-label="Distribution pages"
                            />
                        )}
                    </Stack>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                        flexWrap="wrap"
                        mt={1}
                    >
                        <Typography variant="caption" color="text.secondary">
                            ◇ Mean · ━ Median · ● Image
                        </Typography>
                        <Button
                            size="small"
                            onClick={() => setShowGuide(true)}
                            aria-haspopup="dialog"
                            sx={{ px: 0, fontSize: '.72rem' }}
                        >
                            How to read this chart
                        </Button>
                    </Stack>
                    {chartRows.some(({ data, matchesSummary }) => data && !matchesSummary) && (
                        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                            Some plotted means or image counts differ from the leaderboard summary. Diamonds describe
                            only the available per-image scores; the leaderboard retains its saved aggregate.
                        </Typography>
                    )}
                    {chartRows.some(({ data, expected }) => !data || data.n < expected || data.n < 4) && (
                        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                            Only available scores are plotted. Fewer than four scores are shown as dots without a box;
                            missing scores are never treated as zero.
                        </Typography>
                    )}
                    <Button size="small" aria-expanded={showData} onClick={() => setShowData(!showData)} sx={{ mt: 1 }}>
                        {showData ? 'Hide image scores' : 'View image scores'}
                    </Button>
                    {showData && (
                        <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                                {query.data?.benchmarkCases?.length
                                    ? 'Shared Image labels identify the same benchmark image across teams. Labels beginning with “Submission image” are local to that submission and have no verified cross-team match.'
                                    : 'Submission image numbers are local to each submission, not matched identities across teams.'}
                            </Typography>
                            {chartRows.map(({ row, data, labels, expected }) => (
                                <Box key={row.id} sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Button
                                        size="small"
                                        onClick={() => onOpen(row)}
                                        aria-label={`Inspect ${row.team} image score details`}
                                    >
                                        {row.team}
                                    </Button>
                                    <Typography variant="caption" display="block">
                                        {data?.n || 0}/{expected} images · Mean {formatMetric(data?.mean)} · Median{' '}
                                        {formatMetric(data?.median)}
                                        {data && data.n >= 4
                                            ? ` · Q1 ${formatMetric(data.q1)} · Q3 ${formatMetric(data.q3)}`
                                            : ''}
                                    </Typography>
                                    {!!data && (
                                        <Box
                                            component="ul"
                                            aria-label={`${row.team} image scores`}
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))',
                                                pl: 0,
                                                listStyle: 'none',
                                                gap: 0.5,
                                                my: 1,
                                                fontSize: '.75rem',
                                                fontVariantNumeric: 'tabular-nums',
                                            }}
                                        >
                                            {data.points.map((point) => (
                                                <li key={point.caseId}>
                                                    {labels.get(point.caseId)?.label}: {formatMetric(point.value)}
                                                </li>
                                            ))}
                                        </Box>
                                    )}
                                </Box>
                            ))}
                        </Box>
                    )}
                </>
            )}
            <InfoDialog
                open={showGuide}
                onClose={() => setShowGuide(false)}
                title="Reading score distributions"
                titleId="distribution-guide-title"
                paragraphs={distributionGuideParagraphs}
                closeLabel="Close chart guide"
            />
        </Box>
    );
}
