import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControlLabel,
    IconButton,
    Pagination,
    Skeleton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { useAuth } from '@/app/AuthContext';
import { Batch, engineApi, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { metricLabel } from '@/domains/validation/enginePresentation';
import {
    distributionCaseLabels,
    distributionMatchesSummary,
    imageDistribution,
} from '@/domains/validation/distributionData';
import { appPrimary, brandColors } from '@/app/theme';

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
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [page, setPage] = useState(1);
    const [showData, setShowData] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const source = pinnedOnly && selected.length ? selected : rows;
    const pageSize = narrow ? 3 : 5;
    const pages = Math.max(1, Math.ceil(source.length / pageSize));
    const currentPage = Math.min(page, pages);
    const context = source.map((row) => row.id).join(',');
    useEffect(() => {
        setPage(1);
    }, [context, pageSize]);
    const visible = source.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const ids = visible.map((row) => row.id);
    const query = useQuery({
        queryKey: ['validation-engine', 'distributions', auth.payload.sub, comparisonKey, ids],
        queryFn: ({ signal }) => engineApi.distributions(comparisonKey, ids, signal),
        enabled: !!comparisonKey && !!ids.length,
        retry: false,
        staleTime: 60000,
    });
    const holder = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        if (!holder.current) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(holder.current);
        return () => observer.disconnect();
    }, []);
    const chartRows = visible.map((row) => {
        const entry = query.data?.rows.find((item) => item.batchId === row.id);
        const data = entry ? imageDistribution(entry.cases, group, metric) : undefined;
        return {
            row,
            labels: distributionCaseLabels(entry?.cases || [], query.data?.benchmarkCases),
            matchesSummary: data ? distributionMatchesSummary(data, row.summary?.[group]?.[metric]) : false,
            expected: entry?.expectedCaseCount ?? row.fileCount,
            data,
        };
    });
    const color = `var(--distribution-${group === 'raw' ? 'raw' : 'corrected'})`;
    const left = 55,
        right = Math.max(left, width - 12),
        top = 24,
        bottom = 230;
    const y = (value: number) => bottom - value * (bottom - top);
    const slot = (right - left) / Math.max(visible.length, 1);
    const boxWidth = Math.min(44, slot * 0.4);
    const label = metricLabel(metric);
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
                        <svg
                            width="100%"
                            height={275}
                            viewBox={`0 0 ${width} 275`}
                            role="img"
                            aria-label={`${label} distributions across images by team`}
                            style={{ display: 'block', overflow: 'visible' }}
                        >
                            <desc>
                                {label} by team: mean diamonds, median lines, middle 50%, Tukey whiskers, and individual
                                image scores
                            </desc>
                            <text
                                x={12}
                                y={(top + bottom) / 2}
                                transform={`rotate(-90 12 ${(top + bottom) / 2})`}
                                textAnchor="middle"
                                fontSize={11}
                                fill="var(--mui-palette-text-secondary)"
                            >
                                {label} (0–1)
                            </text>
                            {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                                <g key={tick}>
                                    <line
                                        x1={left}
                                        x2={right}
                                        y1={y(tick)}
                                        y2={y(tick)}
                                        stroke="var(--mui-palette-divider)"
                                    />
                                    <text
                                        x={left - 8}
                                        y={y(tick) + 4}
                                        textAnchor="end"
                                        fontSize={11}
                                        fill="var(--mui-palette-text-secondary)"
                                    >
                                        {tick.toFixed(2)}
                                    </text>
                                </g>
                            ))}
                            {chartRows.map(({ row, data, labels, matchesSummary }, index) => {
                                const x = left + slot * (index + 0.5);
                                return (
                                    <g key={row.id}>
                                        {data ? (
                                            <>
                                                {data.n >= 4 && (
                                                    <g data-testid="distribution-box">
                                                        <line
                                                            x1={x}
                                                            x2={x}
                                                            y1={y(data.lower)}
                                                            y2={y(data.upper)}
                                                            stroke={color}
                                                            strokeWidth={1.5}
                                                        />
                                                        {[data.lower, data.upper].map((value, i) => (
                                                            <line
                                                                key={i}
                                                                x1={x - boxWidth * 0.3}
                                                                x2={x + boxWidth * 0.3}
                                                                y1={y(value)}
                                                                y2={y(value)}
                                                                stroke={color}
                                                                strokeWidth={1.5}
                                                            />
                                                        ))}
                                                        <rect
                                                            x={x - boxWidth / 2}
                                                            y={y(data.q3)}
                                                            width={boxWidth}
                                                            height={Math.max(0, y(data.q1) - y(data.q3))}
                                                            fill={color}
                                                            fillOpacity={0.13}
                                                            stroke={color}
                                                            strokeWidth={1.5}
                                                        />
                                                        <line
                                                            x1={x - boxWidth / 2}
                                                            x2={x + boxWidth / 2}
                                                            y1={y(data.median)}
                                                            y2={y(data.median)}
                                                            stroke={color}
                                                            strokeWidth={3}
                                                        />
                                                    </g>
                                                )}
                                                {data.points.map((point, i) => {
                                                    const outlier =
                                                        data.n >= 4 &&
                                                        (point.value < data.lower || point.value > data.upper);
                                                    // Horizontal offset separates overlapping dots; it never changes the score.
                                                    const offset =
                                                        data.n === 1
                                                            ? 0
                                                            : (((i * 0.61803398875) % 1) - 0.5) * boxWidth * 1.5;
                                                    return (
                                                        <Tooltip
                                                            key={point.caseId}
                                                            title={`${row.team} · ${labels.get(point.caseId)?.label}: ${formatMetric(point.value)}${outlier ? ' · Outlier' : ''}`}
                                                            arrow
                                                        >
                                                            <circle
                                                                data-testid="image-score"
                                                                cx={x + offset}
                                                                cy={y(point.value)}
                                                                r={3.5}
                                                                fill={
                                                                    outlier
                                                                        ? 'var(--mui-palette-background-paper)'
                                                                        : color
                                                                }
                                                                fillOpacity={outlier ? 1 : 0.65}
                                                                stroke={color}
                                                                strokeWidth={outlier ? 1.5 : 0}
                                                            />
                                                        </Tooltip>
                                                    );
                                                })}
                                                <Tooltip
                                                    title={`${row.team} · Mean of plotted images: ${formatMetric(data.mean)} · n=${data.n}${matchesSummary ? ' · Matches leaderboard at displayed precision' : ' · Differs from leaderboard summary or case count'}`}
                                                    arrow
                                                >
                                                    <path
                                                        data-testid="distribution-mean"
                                                        d={`M ${x} ${y(data.mean) - 6} L ${x + 5} ${y(data.mean)} L ${x} ${y(data.mean) + 6} L ${x - 5} ${y(data.mean)} Z`}
                                                        fill="var(--mui-palette-background-paper)"
                                                        stroke={color}
                                                        strokeWidth={2}
                                                    />
                                                </Tooltip>
                                            </>
                                        ) : (
                                            <text
                                                x={x}
                                                y={150}
                                                textAnchor="middle"
                                                fontSize={11}
                                                fill="var(--mui-palette-text-secondary)"
                                            >
                                                No scores
                                            </text>
                                        )}
                                    </g>
                                );
                            })}
                        </svg>
                    )}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${Math.max(visible.length, 1)}, minmax(0, 1fr))`,
                            pl: `${left}px`,
                            pr: '12px',
                            mt: -4,
                            position: 'relative',
                            mb: 1,
                        }}
                    >
                        {chartRows.map(({ row, data, expected }) => {
                            const pinned = selected.some((item) => item.id === row.id);
                            const limitReached = !pinned && selected.length >= 5;
                            return (
                                <Stack key={row.id} alignItems="center" minWidth={0} px={0.25}>
                                    <Button
                                        size="small"
                                        onClick={() => onOpen(row)}
                                        aria-label={`Inspect ${row.team} distribution result`}
                                        sx={{
                                            minWidth: 0,
                                            maxWidth: '100%',
                                            fontSize: '.7rem',
                                            lineHeight: 1.4,
                                            textTransform: 'none',
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {row.team}
                                    </Button>
                                    <Typography variant="caption" color="text.secondary">
                                        n={data?.n || 0}/{expected}
                                    </Typography>
                                    <Tooltip
                                        title={
                                            limitReached
                                                ? 'Unpin a team to compare another (maximum 5)'
                                                : pinned
                                                  ? 'Unpin team'
                                                  : 'Pin team for comparison'
                                        }
                                    >
                                        <span>
                                            <IconButton
                                                size="small"
                                                aria-label={`${pinned ? 'Unpin' : 'Pin'} ${row.team} for comparison`}
                                                aria-pressed={pinned}
                                                disabled={limitReached}
                                                onClick={() => onSelect(row)}
                                                color={pinned ? 'primary' : 'default'}
                                            >
                                                {pinned ? (
                                                    <PushPinIcon fontSize="small" />
                                                ) : (
                                                    <PushPinOutlinedIcon fontSize="small" />
                                                )}
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                </Stack>
                            );
                        })}
                    </Box>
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
            <Dialog
                open={showGuide}
                onClose={() => setShowGuide(false)}
                maxWidth="sm"
                fullWidth
                aria-labelledby="distribution-guide-title"
            >
                <DialogTitle id="distribution-guide-title">Reading score distributions</DialogTitle>
                <DialogContent>
                    <Stack spacing={1.5}>
                        <Typography variant="body2">
                            Each dot is one image’s score. Every image has equal weight. The diamond shows their mean;
                            the line inside the box shows their median.
                        </Typography>
                        <Typography variant="body2">
                            The box contains the middle 50% of scores. Whiskers reach the outer scores within 1.5 times
                            that box’s range. Hollow dots mark scores beyond the whiskers.
                        </Typography>
                        <Typography variant="body2">
                            Whiskers show spread, not standard deviation or confidence intervals. The leaderboard ranks
                            by mean; the diamond matches it when the same image scores are available.
                        </Typography>
                        <Typography variant="body2">
                            Missing scores are omitted, never replaced with zero. With fewer than four scores, only dots
                            and the mean are shown. Use the pin buttons to compare up to five teams.
                        </Typography>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowGuide(false)}>Close chart guide</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
