import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Pagination,
    Skeleton,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { Batch, engineApi, formatMetric, MetricGroup } from './validationEngine';
import { metricLabel } from './enginePresentation';
import { imageDistribution } from './distributionData';

export default function ScoreDistributions({
    rows,
    selected,
    comparisonKey,
    group,
    metric,
    onOpen,
}: {
    rows: Batch[];
    selected: Batch[];
    comparisonKey: string;
    group: MetricGroup;
    metric: string;
    onOpen: (batch: Batch) => void;
}) {
    const { auth } = useAuth();
    const narrow = useMediaQuery('(max-width:600px)');
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [page, setPage] = useState(1);
    const [showData, setShowData] = useState(false);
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
        return {
            row,
            expected: entry?.expectedCaseCount ?? row.fileCount,
            data: entry ? imageDistribution(entry.cases, group, metric) : undefined,
        };
    });
    const color = group === 'raw' ? '#244c73' : '#18877c';
    const left = 55,
        right = Math.max(left, width - 12),
        top = 24,
        bottom = 258;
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
            sx={(theme) => ({ fontFamily: theme.typography.fontFamily })}
        >
            <Stack direction="row" gap={1} alignItems="center" justifyContent="space-between" flexWrap="wrap">
                <Typography component="h3" fontSize=".95rem" fontWeight={650}>
                    How do scores vary across images?
                </Typography>
                {!!selected.length && (
                    <FormControlLabel
                        sx={{ mr: 0 }}
                        control={
                            <Checkbox size="small" checked={pinnedOnly} onChange={(_, value) => setPinnedOnly(value)} />
                        }
                        label={<Typography variant="caption">Pinned teams only</Typography>}
                    />
                )}
            </Stack>
            <Typography variant="caption" color="text.secondary">
                {label} · {group === 'raw' ? 'Raw' : 'Neighbor-corrected'} · One dot per image
            </Typography>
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
                    Per-image scores are unavailable. This view requires the warehouse distributions API. Rankings and
                    history remain available.
                </Alert>
            ) : query.isPending ? (
                <Skeleton variant="rectangular" height={300} sx={{ my: 2 }} />
            ) : (
                <>
                    {width > 0 && (
                        <svg
                            width="100%"
                            height={324}
                            viewBox={`0 0 ${width} 324`}
                            role="img"
                            aria-label={`${label} distributions across images by team`}
                            style={{ display: 'block', overflow: 'visible' }}
                        >
                            <title>
                                {label} by team: median, middle 50%, Tukey whiskers, and individual image scores
                            </title>
                            <text
                                x={12}
                                y={(top + bottom) / 2}
                                transform={`rotate(-90 12 ${(top + bottom) / 2})`}
                                textAnchor="middle"
                                fontSize={11}
                                fill="#566377"
                            >
                                {label} (0–1)
                            </text>
                            {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                                <g key={tick}>
                                    <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#e2e5e9" />
                                    <text x={left - 8} y={y(tick) + 4} textAnchor="end" fontSize={11} fill="#566377">
                                        {tick.toFixed(2)}
                                    </text>
                                </g>
                            ))}
                            {chartRows.map(({ row, expected, data }, index) => {
                                const x = left + slot * (index + 0.5);
                                const maxChars = Math.max(5, Math.floor(slot / 7));
                                const shortName =
                                    row.team.length > maxChars ? `${row.team.slice(0, maxChars - 1)}…` : row.team;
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
                                                            title={`${row.team} · ${point.caseId.replace('case-', 'Image ')}: ${formatMetric(point.value)}${outlier ? ' · Outlier' : ''}`}
                                                            arrow
                                                        >
                                                            <circle
                                                                data-testid="image-score"
                                                                cx={x + offset}
                                                                cy={y(point.value)}
                                                                r={3.5}
                                                                fill={outlier ? '#fff' : color}
                                                                fillOpacity={outlier ? 1 : 0.65}
                                                                stroke={color}
                                                                strokeWidth={outlier ? 1.5 : 0}
                                                            />
                                                        </Tooltip>
                                                    );
                                                })}
                                            </>
                                        ) : (
                                            <text x={x} y={150} textAnchor="middle" fontSize={11} fill="#566377">
                                                No scores
                                            </text>
                                        )}
                                        <Tooltip title={row.team}>
                                            <text x={x} y={283} textAnchor="middle" fontSize={11} fill="#334155">
                                                {shortName}
                                            </text>
                                        </Tooltip>
                                        <text x={x} y={300} textAnchor="middle" fontSize={11} fill="#566377">
                                            n={data?.n || 0}/{expected}
                                        </text>
                                    </g>
                                );
                            })}
                            <text x={(left + right) / 2} y={321} textAnchor="middle" fontSize={11} fill="#566377">
                                Team
                            </text>
                        </svg>
                    )}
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
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        Box = middle 50%; line = median. Whiskers reach the outer scores within 1.5× the box’s range;
                        hollow dots are outliers. These are not standard deviations. Rankings still use the mean.
                    </Typography>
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
                                Image numbers are local to each submission, not matched identities across teams.
                            </Typography>
                            {chartRows.map(({ row, data, expected }) => (
                                <Box key={row.id} sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                                    <Button
                                        size="small"
                                        onClick={() => onOpen(row)}
                                        aria-label={`Inspect ${row.team} distribution result`}
                                    >
                                        {row.team}
                                    </Button>
                                    <Typography variant="caption" display="block">
                                        {data?.n || 0}/{expected} images · Median {formatMetric(data?.median)}
                                        {data && data.n >= 4
                                            ? ` · Q1 ${formatMetric(data.q1)} · Q3 ${formatMetric(data.q3)}`
                                            : ''}
                                    </Typography>
                                    {!!data && (
                                        <Box
                                            component="ol"
                                            aria-label={`${row.team} image scores`}
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit,minmax(115px,1fr))',
                                                pl: 3,
                                                gap: 0.5,
                                                my: 1,
                                                fontSize: '.75rem',
                                                fontVariantNumeric: 'tabular-nums',
                                            }}
                                        >
                                            {data.points.map((point) => (
                                                <li
                                                    key={point.caseId}
                                                    value={Number(point.caseId.replace('case-', '')) || undefined}
                                                >
                                                    {formatMetric(point.value)}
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
        </Box>
    );
}
