import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, LinearProgress, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { LineChart } from '@mui/x-charts/LineChart';
import { useAuth } from '@/app/AuthContext';
import { Batch, engineApi, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { metricDirection, metricLabel } from '@/features/ValidationEngine/enginePresentation';
import { bestScoreHistory } from '@/features/ValidationEngine/Leaderboard/historySeries';
import { historyTimeAxis } from '@/lib/historyTimeAxis';
import { appPrimary } from '@/app/theme';

function HistoryPlaceholder({
    unavailable,
    complete,
    isFetching,
    loadedCount,
    canContinue,
    onRetry,
    onContinue,
}: {
    unavailable: boolean;
    complete: boolean;
    isFetching: boolean;
    loadedCount: number;
    canContinue: boolean;
    onRetry: () => void;
    onContinue: () => void;
}) {
    if (unavailable)
        return (
            <Alert
                severity="info"
                sx={{ mt: 2 }}
                action={
                    <Button onClick={onRetry} size="small">
                        Retry
                    </Button>
                }
            >
                Comparable history is unavailable. The updated warehouse history API must be deployed; changed benchmark
                versions may also require a refresh. Current rankings remain available.
            </Alert>
        );
    if (!complete)
        return (
            <Box sx={{ py: 4 }}>
                {isFetching && <LinearProgress sx={{ mb: 2 }} />}
                <Typography variant="body2" color="text.secondary">
                    Loading comparable completed results… {loadedCount} loaded. The progress chart appears when the
                    complete history is available.
                </Typography>
                {canContinue && <Button onClick={onContinue}>Continue loading history</Button>}
            </Box>
        );
    return (
        <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
            No eligible historical scores match these filters.
        </Typography>
    );
}

export default function BenchmarkHistory({
    comparisonKey,
    group,
    metric,
    search,
    onOpen,
}: {
    comparisonKey: string;
    group: MetricGroup;
    metric: string;
    search: string;
    onOpen: (row: Batch) => void;
}) {
    const { auth } = useAuth();
    const cache = useQueryClient();
    const compact = useMediaQuery(useTheme().breakpoints.down('sm'));
    const [pageBudget, setPageBudget] = useState(25);
    const key = ['validation-engine', 'history', auth.payload.sub, comparisonKey];
    const history = useInfiniteQuery({
        queryKey: key,
        initialPageParam: undefined as string | undefined,
        queryFn: ({ pageParam, signal }) => engineApi.history(comparisonKey, pageParam, signal),
        getNextPageParam: (page) => (page.hasMore ? page.nextCursor ?? undefined : undefined),
        enabled: !!comparisonKey,
        retry: false,
        staleTime: 60000,
        refetchOnWindowFocus: false,
    });
    const count = history.data?.pages.length || 0;
    const { hasNextPage, isFetching, isError, fetchNextPage } = history;
    useEffect(() => {
        if (hasNextPage && !isFetching && !isError && count < pageBudget) void fetchNextPage();
    }, [hasNextPage, isFetching, isError, fetchNextPage, count, pageBudget]);
    const pages = history.data?.pages || [];
    const rows = pages.flatMap((page) => page.rows);
    const scope = pages[0]?.scope;
    const validScope = pages.every(
        (page) => page.scope.id === scope?.id && page.comparisonKey === comparisonKey && page.asOf === pages[0]?.asOf
    );
    const complete = !!pages.length && !history.hasNextPage && !history.isFetching && !history.isError && validScope;
    const points = complete ? bestScoreHistory(rows, group, metric, search) : [];
    const timeAxis = historyTimeAxis(
        points.map((point) => point.date),
        compact
    );
    const refresh = () => {
        setPageBudget(25);
        void cache.resetQueries({ queryKey: key, exact: true });
    };
    return (
        <Box component="section" aria-label="Benchmark progress" sx={{ minWidth: 0 }}>
            <Box sx={{ minHeight: 64 }}>
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    gap={1}
                    sx={{ minHeight: 38 }}
                >
                    <Typography
                        component="h3"
                        fontSize=".95rem"
                        fontWeight={650}
                        sx={{ minHeight: 38, display: 'flex', alignItems: 'center' }}
                    >
                        Best eligible score over time
                    </Typography>
                    <Button size="small" onClick={refresh} disabled={history.isFetching}>
                        Refresh history
                    </Button>
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block">
                    {metricLabel(metric)} · {group === 'raw' ? 'Raw' : 'Neighbor-corrected'} · Completion time (UTC)
                    {search ? ` · Teams matching “${search}”` : ''}
                </Typography>
            </Box>
            {!points.length ? (
                <HistoryPlaceholder
                    unavailable={history.isError || !validScope}
                    complete={complete}
                    isFetching={history.isFetching}
                    loadedCount={rows.length}
                    canContinue={count >= pageBudget && history.hasNextPage}
                    onRetry={refresh}
                    onContinue={() => setPageBudget((v) => v + 25)}
                />
            ) : (
                <>
                    <LineChart
                        height={275}
                        margin={{ left: 25, right: 60, top: 24, bottom: 0 }}
                        xAxis={[
                            {
                                scaleType: 'time',
                                height: 45,
                                data: points.map((p) => p.date),
                                min: timeAxis.min,
                                max: timeAxis.max,
                                domainLimit: 'strict',
                                tickInterval: timeAxis.ticks,
                                tickLabelInterval: () => true,
                                valueFormatter: (date: Date, context) =>
                                    context.location === 'tick'
                                        ? timeAxis.formatTick(date)
                                        : date.toISOString().replace('T', ' ').replace('.000Z', ' UTC'),
                                tickLabelStyle: { fontSize: 10 },
                            },
                        ]}
                        yAxis={[{ min: 0, max: 1, width: 35, tickNumber: 3, tickLabelStyle: { fontSize: 10 } }]}
                        series={[
                            {
                                id: 'best',
                                label: `Best ${metricLabel(metric)}`,
                                data: points.map((p) => p.score),
                                curve: 'stepAfter',
                                showMark: points.length <= 30,
                                color: appPrimary,
                                valueFormatter: (value, { dataIndex }) =>
                                    `${formatMetric(value)} · ${points[dataIndex].row.team}`,
                            },
                        ]}
                        onMarkClick={(_, item) => {
                            if (item.dataIndex !== undefined) onOpen(points[item.dataIndex].row);
                        }}
                        hideLegend
                        skipAnimation
                        grid={{ horizontal: true }}
                        aria-label="Best eligible score by completion time"
                    />
                    {points.length < 2 && (
                        <Typography variant="body2" color="text.secondary" mt={2}>
                            One completion time is available. More comparable submissions are needed to establish a
                            trend.
                        </Typography>
                    )}
                    <Stack direction="row" flexWrap="wrap" gap={1}>
                        <Button size="small" onClick={() => onOpen(points[points.length - 1].row)}>
                            Inspect best historical result
                        </Button>
                        <Typography variant="caption" color="text.secondary" alignSelf="center">
                            {rows.length} eligible completed submissions loaded
                        </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        A step changes only when a {metricDirection(metric) === 'lower' ? 'lower' : 'higher'} eligible
                        score is recorded. This is the best historical score, not the latest-submission leaderboard.
                    </Typography>
                </>
            )}
            <Typography variant="caption" color="text.secondary" display="block" mt={2}>
                Same image set, challenge revision, and evaluation/aggregation versions only. History is reconstructed
                using current visibility rules; withdrawn results are excluded.{' '}
                {pages[0] &&
                    `Snapshot: ${new Date(pages[0].asOf).toLocaleString()}${scope ? ` · Revision ${scope.challengeRevision}` : ''}.`}
            </Typography>
        </Box>
    );
}
