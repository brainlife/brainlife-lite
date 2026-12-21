import { useState } from 'react';
import {
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    IconButton,
    Skeleton,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import { Pin, PinOff } from 'lucide-react';
import { Batch, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import { metricDirection, metricLabel, scoreValue } from '@/features/ValidationEngine/enginePresentation';
import ScoringModeHelp from '@/features/ValidationEngine/ScoringModeHelp';
import { chartColors } from '@/app/theme';

function RankingPlaceholder({ loading, unavailable }: { loading: boolean; unavailable: boolean }) {
    if (loading) return <Skeleton height={240} />;
    return (
        <Typography color="text.secondary" variant="body2" sx={{ py: 5 }}>
            {unavailable ? 'Results are unavailable.' : 'No comparable results match these filters.'}
        </Typography>
    );
}

export default function RankingChart({
    rows,
    group,
    metric,
    selectedIds,
    onSelect,
    onOpen,
    loading,
    unavailable,
    rank,
}: {
    rows: Batch[];
    group: MetricGroup;
    metric: string;
    selectedIds: string[];
    onSelect: (row: Batch) => void;
    onOpen: (row: Batch) => void;
    loading: boolean;
    unavailable: boolean;
    rank: (row: Batch) => number | undefined;
}) {
    const [paired, setPaired] = useState(false);
    const [showSd, setShowSd] = useState(true);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const current = Math.min(page, Math.max(0, Math.ceil(rows.length / size) - 1));
    const shown = rows.slice(current * size, (current + 1) * size);
    const position = (value: number) => `${Math.max(0, Math.min(1, value)) * 100}%`;
    return (
        <Box component="section" aria-label="Performance comparison" sx={{ minWidth: 0 }}>
            <Typography component="h3" fontSize=".95rem" fontWeight={650}>
                Which teams perform best?
            </Typography>
            <Typography variant="caption" color="text.secondary">
                {metricLabel(metric)} · 0–1 · {metricDirection(metric) === 'lower' ? 'Lower' : 'Higher'} is better ·
                Select a result to inspect it
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center" my={1}>
                <FormControlLabel
                    sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: '.75rem' } }}
                    control={<Checkbox size="small" checked={paired} onChange={(_, v) => setPaired(v)} />}
                    label="Compare scoring modes"
                />
                {!paired && (
                    <FormControlLabel
                        sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: '.75rem' } }}
                        control={<Checkbox size="small" checked={showSd} onChange={(_, v) => setShowSd(v)} />}
                        label="Show variation"
                    />
                )}
                {paired && <ScoringModeHelp compact />}
            </Stack>
            {paired && (
                <Typography variant="caption" display="block" color="text.secondary" mb={1}>
                    Navy = raw · Teal = neighbor-corrected. Order follows the selected scoring mode.
                </Typography>
            )}
            {loading || unavailable || !rows.length ? (
                <RankingPlaceholder loading={loading} unavailable={unavailable} />
            ) : (
                <>
                    <Box sx={{ maxHeight: 460, overflowY: 'auto', pr: 0.5 }}>
                        {shown.map((row) => {
                            const score = row.summary?.[group]?.[metric];
                            const mean = scoreValue(score);
                            const sd =
                                score &&
                                score.n >= 2 &&
                                typeof score.std === 'number' &&
                                Number.isFinite(score.std) &&
                                score.std >= 0
                                    ? score.std
                                    : undefined;
                            const groups: MetricGroup[] = paired
                                ? ['raw', 'target_informed_neighbor_corrected']
                                : [group];
                            const selected = selectedIds.includes(row.id);
                            return (
                                <Stack
                                    key={row.id}
                                    direction="row"
                                    gap={0.25}
                                    alignItems="center"
                                    sx={{ borderRadius: 1, bgcolor: selected ? 'action.selected' : 'transparent' }}
                                >
                                    <IconButton
                                        size="small"
                                        aria-label={`${selected ? 'Unpin' : 'Pin'} ${row.team} for comparison`}
                                        aria-pressed={selected}
                                        disabled={!selected && selectedIds.length >= 5}
                                        onClick={() => onSelect(row)}
                                    >
                                        {selected ? <PinOff size={14} /> : <Pin size={14} />}
                                    </IconButton>
                                    <Button
                                        onClick={() => onOpen(row)}
                                        aria-label={`Inspect ${row.team} ${metricLabel(metric)} result`}
                                        sx={{
                                            flex: 1,
                                            minWidth: 0,
                                            display: 'block',
                                            textAlign: 'left',
                                            color: 'text.primary',
                                            px: 1,
                                            py: 1,
                                        }}
                                    >
                                        <Stack
                                            direction={{ xs: 'column', sm: 'row' }}
                                            justifyContent="space-between"
                                            gap={0.25}
                                        >
                                            <Typography fontSize=".77rem" fontWeight={600} noWrap title={row.team}>
                                                {rank(row) ? `#${rank(row)} · ` : ''}
                                                {row.team}
                                            </Typography>
                                            <Typography
                                                variant="caption"
                                                sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
                                            >
                                                {formatMetric(mean)}
                                                {!paired && showSd ? ` ± ${formatMetric(sd)}` : ''} · n={score?.n || 0}
                                            </Typography>
                                        </Stack>
                                        {groups.map((mode, index) => {
                                            const item = row.summary?.[mode]?.[metric],
                                                value = scoreValue(item);
                                            return (
                                                <Box key={mode} sx={{ mt: 0.5 }}>
                                                    {paired && (
                                                        <Typography
                                                            variant="caption"
                                                            color="text.secondary"
                                                            sx={{ fontSize: '.65rem' }}
                                                        >
                                                            {index === 0 ? 'Raw' : 'Corrected'} {formatMetric(value)} ·
                                                            n={item?.n || 0}
                                                        </Typography>
                                                    )}
                                                    <Box
                                                        aria-hidden="true"
                                                        sx={{
                                                            position: 'relative',
                                                            height: 13,
                                                            bgcolor: 'action.hover',
                                                            borderRadius: 0.5,
                                                        }}
                                                    >
                                                        {value !== undefined && (
                                                            <Box
                                                                sx={{
                                                                    position: 'absolute',
                                                                    inset: '3px auto 3px 0',
                                                                    width: position(value),
                                                                    bgcolor:
                                                                        paired && index === 1
                                                                            ? chartColors[1]
                                                                            : chartColors[0],
                                                                    borderRadius: 0.5,
                                                                }}
                                                            />
                                                        )}
                                                        {!paired &&
                                                            showSd &&
                                                            value !== undefined &&
                                                            sd !== undefined && (
                                                                <>
                                                                    <Box
                                                                        sx={{
                                                                            position: 'absolute',
                                                                            top: 6,
                                                                            left: position(value - sd),
                                                                            width: `${Math.max(0, Math.min(1, value + sd) - Math.max(0, value - sd)) * 100}%`,
                                                                            height: 2,
                                                                            bgcolor: 'primary.dark',
                                                                        }}
                                                                    />
                                                                    {[value - sd, value + sd].map((edge, i) => (
                                                                        <Box
                                                                            key={i}
                                                                            sx={{
                                                                                position: 'absolute',
                                                                                top: 1,
                                                                                left: position(edge),
                                                                                width: 2,
                                                                                height: 11,
                                                                                bgcolor: 'primary.dark',
                                                                            }}
                                                                        />
                                                                    ))}
                                                                </>
                                                            )}
                                                    </Box>
                                                </Box>
                                            );
                                        })}
                                    </Button>
                                </Stack>
                            );
                        })}
                    </Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ pl: 4, pr: 1.5 }}>
                        <Typography variant="caption" color="text.secondary">
                            0
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            1
                        </Typography>
                    </Stack>
                    {rows.length > 10 && (
                        <TablePagination
                            component="div"
                            count={rows.length}
                            rowsPerPage={size}
                            page={current}
                            onPageChange={(_, v) => setPage(v)}
                            onRowsPerPageChange={(e) => {
                                setSize(Number(e.target.value));
                                setPage(0);
                            }}
                            rowsPerPageOptions={[10, 20]}
                            labelRowsPerPage="Teams"
                            sx={{
                                '& .MuiTablePagination-toolbar': { px: 0, flexWrap: 'wrap' },
                                '& .MuiTablePagination-selectLabel': { fontSize: '.72rem' },
                            }}
                        />
                    )}
                </>
            )}
            <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                {paired
                    ? 'These are different scoring modes for the same submission, not an improvement over time. Sample counts may differ.'
                    : 'Whiskers show ±1 standard deviation across images, clipped to 0–1; they are not confidence intervals. Each image has equal weight.'}{' '}
                Pin up to five teams to compare their other metrics below.
            </Typography>
        </Box>
    );
}
