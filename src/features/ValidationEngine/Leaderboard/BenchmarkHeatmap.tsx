import ImageInspectButton from '@/features/ValidationEngine/components/ImageInspectButton';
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
import { metricLabel, metricDirection } from '@/features/ValidationEngine/enginePresentation';
import {
    benchmarkImageScore,
    hasUnmatchedScores,
    heatmapColor,
    heatmapGradient,
} from '@/features/ValidationEngine/Leaderboard/heatmapData';
import { useHeatmapImages } from '@/features/ValidationEngine/Leaderboard/useHeatmapImages';
import { useTeamDistributions } from '@/features/ValidationEngine/Leaderboard/useTeamDistributions';
import { useElementWidth } from '@/lib/useElementWidth';
import HeatmapTable, { HeatmapCell } from '@/ui/HeatmapTable';

function HeatmapPlaceholder({
    hasTeams,
    isError,
    isPending,
    onRetry,
}: {
    hasTeams: boolean;
    isError: boolean;
    isPending: boolean;
    onRetry: () => void;
}) {
    if (!hasTeams)
        return (
            <Typography variant="body2" color="text.secondary" py={3}>
                No eligible teams match these filters.
            </Typography>
        );
    if (isError)
        return (
            <Alert
                severity="info"
                sx={{ my: 2 }}
                action={
                    <Button size="small" onClick={onRetry}>
                        Retry
                    </Button>
                }
            >
                Image comparisons are unavailable. The updated warehouse image-mapping API is required; the leaderboard
                remains available.
            </Alert>
        );
    if (isPending) return <Skeleton variant="rectangular" height={170} sx={{ my: 2 }} />;
    return (
        <Alert severity="info" sx={{ my: 2 }}>
            Comparable image mapping is unavailable. Shared benchmark image identities are required; submission-local
            image numbers are never compared.
        </Alert>
    );
}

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
    const [focus, setFocus] = useState<HeatmapCell | null>(null);
    const pageSize = mobile ? 5 : 10;
    const { pinnedOnly, setPinnedOnly, setPage, source, pages, currentPage, visible, query } = useTeamDistributions({
        rows,
        selected,
        comparisonKey,
        pageSize,
        userId: auth.payload.sub,
    });
    const { ref: holder, width } = useElementWidth<HTMLDivElement>();
    const manifest = query.data?.benchmarkCases || [];
    const nameWidth = mobile ? 108 : 180;
    const { images, columns, imagePages, currentImagePage, setImagePage } = useHeatmapImages(
        manifest,
        comparisonKey,
        width,
        nameWidth
    );
    const score = ({ rowId, columnId }: HeatmapCell) =>
        benchmarkImageScore(
            query.data?.rows.find((row) => row.batchId === rowId)?.cases || [],
            columnId,
            group,
            metric
        );
    const selectedRow = visible.find((row) => row.id === focus?.rowId);
    const selectedImage = images.find((image) => image.id === focus?.columnId);
    const selectedScore = focus && selectedRow && selectedImage ? score(focus) : undefined;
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
            {!source.length || query.isError || query.isPending || !manifest.length ? (
                <HeatmapPlaceholder
                    hasTeams={!!source.length}
                    isError={query.isError}
                    isPending={query.isPending}
                    onRetry={() => void query.refetch()}
                />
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
                    <HeatmapTable
                        ariaLabel={`${label} by benchmark image`}
                        nameHeader="Team / method"
                        nameWidth={nameWidth}
                        columns={images}
                        rows={visible.map((row) => ({ id: row.id, name: row.team }))}
                        valueLabel={label}
                        getValue={score}
                        formatValue={formatMetric}
                        getColor={heatmapColor}
                        active={focus}
                        onRowOpen={(id) => onOpen(visible.find((row) => row.id === id)!)}
                        onCellSelect={setFocus}
                    />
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
                                    aria-label="Heatmap team pages"
                                />
                            )}
                        </Stack>
                    </Stack>
                    {hasUnmatchedScores(query.data) && (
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
