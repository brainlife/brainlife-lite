import ImageInspectButton from './components/ImageInspectButton';
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    ButtonBase,
    Checkbox,
    FormControlLabel,
    Pagination,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useAuth } from '@/app/AuthContext';
import { Batch, engineApi, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { metricLabel, metricDirection } from '@/domains/validation/enginePresentation';
import { benchmarkImageScore, heatmapColor, heatmapGradient } from '@/domains/validation/heatmapData';

export default function BenchmarkHeatmap({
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
    const mobile = useMediaQuery('(max-width:600px)');
    const [pinnedOnly, setPinnedOnly] = useState(false);
    const [page, setPage] = useState(1);
    const [imagePage, setImagePage] = useState(0);
    const [focus, setFocus] = useState<{ batchId: string; imageId: string } | null>(null);
    const source = pinnedOnly && selected.length ? selected : rows;
    const pageSize = mobile ? 5 : 10;
    const pages = Math.max(1, Math.ceil(source.length / pageSize));
    const current = Math.min(page, pages);
    const sourceKey = source.map((row) => row.id).join(',');
    useEffect(() => {
        setPage(1);
    }, [sourceKey, pageSize]);
    const visible = source.slice((current - 1) * pageSize, current * pageSize);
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
    const manifest = query.data?.benchmarkCases || [];
    const nameWidth = mobile ? 108 : 180;
    const columns = Math.max(1, Math.min(12, Math.floor((width - nameWidth) / 58)));
    const imagePages = Math.max(1, Math.ceil(manifest.length / columns));
    const currentImagePage = Math.min(imagePage, imagePages - 1);
    useEffect(() => {
        setImagePage(0);
    }, [comparisonKey, columns]);
    const images = manifest.slice(currentImagePage * columns, (currentImagePage + 1) * columns);
    const score = (batchId: string, imageId: string) =>
        benchmarkImageScore(
            query.data?.rows.find((row) => row.batchId === batchId)?.cases || [],
            imageId,
            group,
            metric
        );
    const selectedRow = visible.find((row) => row.id === focus?.batchId);
    const selectedImage = images.find((image) => image.id === focus?.imageId);
    const selectedScore = selectedRow && selectedImage ? score(selectedRow.id, selectedImage.id) : undefined;
    const unmatched = query.data?.rows.some((row) =>
        row.cases.some((item) => !manifest.some((image) => image.id === item.benchmarkCaseId))
    );
    const label = metricLabel(metric);
    return (
        <Box
            component="section"
            aria-label="Benchmark image heatmap"
            ref={holder}
            sx={{ pt: 2.5, pb: 2, borderTop: '1px solid', borderColor: 'divider', minWidth: 0 }}
        >
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
                <Typography component="h3" fontSize=".95rem" fontWeight={650}>
                    Where do methods perform well?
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
                {label} · {group === 'raw' ? 'Raw' : 'Neighbor-corrected'} · Each column is the same benchmark image
                across teams
            </Typography>
            {!source.length ? (
                <Typography variant="body2" color="text.secondary" py={3}>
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
                    Image comparisons are unavailable. The updated warehouse image-mapping API is required; the
                    leaderboard remains available.
                </Alert>
            ) : query.isPending ? (
                <Skeleton variant="rectangular" height={170} sx={{ my: 2 }} />
            ) : !manifest.length ? (
                <Alert severity="info" sx={{ my: 2 }}>
                    Comparable image mapping is unavailable. Shared benchmark image identities are required;
                    submission-local image numbers are never compared.
                </Alert>
            ) : (
                <>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        flexWrap="wrap"
                        gap={1}
                        mt={1.5}
                        mb={1}
                    >
                        <Typography variant="caption" color="text.secondary">
                            Images {currentImagePage * columns + 1}–
                            {Math.min((currentImagePage + 1) * columns, manifest.length)} of {manifest.length} ·{' '}
                            {metricDirection(metric) === 'lower' ? 'Lower' : 'Higher'} is better
                        </Typography>
                        {imagePages > 1 && (
                            <Stack direction="row" gap={1}>
                                <Button
                                    size="small"
                                    disabled={!currentImagePage}
                                    onClick={() => setImagePage(currentImagePage - 1)}
                                >
                                    Previous images
                                </Button>
                                <Button
                                    size="small"
                                    disabled={currentImagePage === imagePages - 1}
                                    onClick={() => setImagePage(currentImagePage + 1)}
                                >
                                    Next images
                                </Button>
                            </Stack>
                        )}
                    </Stack>
                    <Table
                        size="small"
                        aria-label={`${label} by benchmark image`}
                        sx={{
                            tableLayout: 'fixed',
                            width: '100%',
                            '& td, & th': { p: 0.4, borderBottom: 'none' },
                            '& th': { fontSize: '.7rem', color: 'text.secondary' },
                        }}
                    >
                        <colgroup>
                            <col style={{ width: nameWidth }} />
                            {images.map((image) => (
                                <col key={image.id} />
                            ))}
                        </colgroup>
                        <TableHead>
                            <TableRow>
                                <TableCell>Team / method</TableCell>
                                {images.map((image) => (
                                    <TableCell key={image.id} align="center" scope="col">
                                        {image.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {visible.map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell component="th" scope="row">
                                        <Tooltip title={row.team}>
                                            <Button
                                                size="small"
                                                onClick={() => onOpen(row)}
                                                sx={{
                                                    maxWidth: '100%',
                                                    minWidth: 0,
                                                    justifyContent: 'flex-start',
                                                    fontSize: '.75rem',
                                                    fontWeight: 600,
                                                    textTransform: 'none',
                                                    textAlign: 'left',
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
                                                    {row.team}
                                                </Box>
                                            </Button>
                                        </Tooltip>
                                    </TableCell>
                                    {images.map((image) => {
                                        const value = score(row.id, image.id);
                                        const active = focus?.batchId === row.id && focus?.imageId === image.id;
                                        return (
                                            <TableCell key={image.id} align="center">
                                                <Tooltip
                                                    title={`${row.team} · ${image.label} · ${label} ${formatMetric(value)}`}
                                                >
                                                    <Box>
                                                        <ButtonBase
                                                            disabled={value === undefined}
                                                            onClick={() =>
                                                                setFocus({ batchId: row.id, imageId: image.id })
                                                            }
                                                            aria-pressed={active}
                                                            aria-label={`${row.team}, ${image.label}, ${label} ${value === undefined ? 'No score' : formatMetric(value)}`}
                                                            sx={(theme) => {
                                                                const outline = `2px solid var(--mui-palette-text-primary)`;
                                                                return {
                                                                    width: '100%',
                                                                    minHeight: 44,
                                                                    fontSize: '.75rem',
                                                                    fontVariantNumeric: 'tabular-nums',
                                                                    borderRadius: 0.5,
                                                                    ...(value === undefined
                                                                        ? {
                                                                              backgroundColor:
                                                                                  'var(--mui-palette-surfaceMuted)',
                                                                              color: 'var(--mui-palette-text-disabled)',
                                                                          }
                                                                        : {
                                                                              ...heatmapColor(value),
                                                                              ...theme.applyStyles(
                                                                                  'dark',
                                                                                  heatmapColor(value, 'dark')
                                                                              ),
                                                                          }),
                                                                    outline: active ? outline : undefined,
                                                                    outlineOffset: 1,
                                                                    '&.Mui-focusVisible': { outline, outlineOffset: 1 },
                                                                    '&:hover': {
                                                                        boxShadow: 'inset 0 0 0 2px currentColor',
                                                                    },
                                                                };
                                                            }}
                                                        >
                                                            {value === undefined ? '—' : value.toFixed(3)}
                                                        </ButtonBase>
                                                    </Box>
                                                </Tooltip>
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        gap={1.5}
                        flexWrap="wrap"
                        mt={1.5}
                    >
                        <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
                            <Typography variant="caption" color="text.secondary">
                                0
                            </Typography>
                            <Box
                                aria-hidden
                                sx={(theme) => ({
                                    width: 80,
                                    height: 6,
                                    background: heatmapGradient('light'),
                                    ...theme.applyStyles('dark', { background: heatmapGradient('dark') }),
                                })}
                            />
                            <Typography variant="caption" color="text.secondary">
                                1 · Higher score = stronger color · — No matched score
                            </Typography>
                        </Stack>
                        <Stack direction="row" gap={1.5} alignItems="center" flexWrap="wrap">
                            <Typography variant="caption" color="text.secondary">
                                {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, source.length)} of{' '}
                                {source.length} teams ·{' '}
                                {pinnedOnly && selected.length ? 'Pinned selection' : 'Leaderboard order'}
                            </Typography>
                            {pages > 1 && (
                                <Pagination
                                    count={pages}
                                    page={current}
                                    onChange={(_, value) => setPage(value)}
                                    size="small"
                                    siblingCount={0}
                                    boundaryCount={1}
                                    aria-label="Heatmap team pages"
                                />
                            )}
                        </Stack>
                    </Stack>
                    {unmatched && (
                        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                            Some scores could not be matched reliably to benchmark images and are omitted from this
                            heatmap.
                        </Typography>
                    )}
                    {selectedRow && selectedImage && selectedScore !== undefined ? (
                        <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap" mt={1} aria-live="polite">
                            <Typography variant="body2" sx={{ fontSize: '.8rem' }}>
                                {selectedRow.team} · {selectedImage.label} · {label} {formatMetric(selectedScore)}
                            </Typography>
                            <ImageInspectButton
                                batch={selectedRow}
                                imageId={selectedImage.id}
                                group={group}
                                teams={rows}
                            />
                            <Button size="small" onClick={() => onOpen(selectedRow)}>
                                Open team result
                            </Button>
                        </Stack>
                    ) : (
                        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                            Select a score to inspect it. Image labels are shared within this benchmark only.
                        </Typography>
                    )}
                </>
            )}
        </Box>
    );
}
