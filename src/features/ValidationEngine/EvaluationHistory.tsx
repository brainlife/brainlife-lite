import ImageInspectButton from './components/ImageInspectButton';
import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    IconButton,
    InputAdornment,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { CheckCheck, ChevronRight, CircleAlert, Clock3, History, Search } from 'lucide-react';
import { Batch, formatMetric } from '@/domains/validation/validationEngine';
import { engineFilterSx, engineTableSx, evaluationStatus, scoreValue } from '@/domains/validation/enginePresentation';

export default function EvaluationHistory({
    batches,
    loading,
    error,
    onRetry,
    uploadErrors,
    onOpen,
    filter,
    onFilterChange,
}: {
    batches: Batch[];
    loading: boolean;
    error?: string;
    onRetry?: () => void;
    uploadErrors: Record<string, string>;
    onOpen: (id: string) => void;
    filter: string;
    onFilterChange: (value: string) => void;
}) {
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(10);
    const ordered = [...batches].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const matching = ordered.filter(
        (batch) =>
            (filter === 'all' || evaluationStatus(batch, uploadErrors).kind === filter) &&
            `${batch.team} ${batch.description}`.toLowerCase().includes(search.trim().toLowerCase())
    );
    const counts = ordered.reduce(
        (result, batch) => {
            result[evaluationStatus(batch, uploadErrors).kind]++;
            return result;
        },
        { all: ordered.length, active: 0, attention: 0, complete: 0 }
    );
    const rows = matching.slice(0, limit);
    return (
        <Box component="section" aria-label="Your evaluations" sx={{ minWidth: 0 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1} mb={2.5}>
                <Box>
                    <Typography component="h2" fontSize="1.05rem" fontWeight={700}>
                        Your evaluations
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Track submissions and inspect your saved results.
                    </Typography>
                </Box>
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                >
                    <Clock3 size={13} /> {error ? 'Updates unavailable' : 'Updates every 5 seconds'}
                </Typography>
            </Stack>
            <Stack direction={{ xs: 'column', md: 'row' }} gap={1.5} mb={1.5} sx={engineFilterSx}>
                <TextField
                    size="small"
                    placeholder="Find a team or method"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setLimit(10);
                    }}
                    inputProps={{ 'aria-label': 'Find an evaluation' }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={15} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ width: { xs: '100%', sm: 240 } }}
                />
                <Stack
                    direction="row"
                    gap={0.5}
                    flexWrap="wrap"
                    role="group"
                    aria-label="Evaluation status filters"
                    sx={{ ml: { md: 'auto' } }}
                >
                    {[
                        { value: 'all', label: 'All', icon: History },
                        { value: 'active', label: 'In progress', icon: Clock3 },
                        { value: 'attention', label: 'Needs attention', icon: CircleAlert },
                        { value: 'complete', label: 'Complete', icon: CheckCheck },
                    ].map(({ value, label, icon: Icon }) => (
                        <Button
                            key={value}
                            size="small"
                            aria-pressed={filter === value}
                            onClick={() => {
                                onFilterChange(value);
                                setLimit(10);
                            }}
                            sx={{
                                minWidth: 0,
                                minHeight: { xs: 40, sm: 36 },
                                px: 1,
                                gap: 0.75,
                                fontSize: '.75rem',
                                fontWeight: filter === value ? 650 : 500,
                                color: filter === value ? 'text.primary' : 'text.secondary',
                                bgcolor: filter === value ? 'action.selected' : 'transparent',
                                '&:hover': { bgcolor: 'action.hover' },
                            }}
                        >
                            <Icon size={14} />
                            {label}
                            {!loading && !error && (
                                <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 650 }}>
                                    {counts[value as keyof typeof counts]}
                                </Box>
                            )}
                        </Button>
                    ))}
                </Stack>
            </Stack>
            {error && (
                <Alert
                    severity="warning"
                    sx={{ mb: 2 }}
                    action={
                        onRetry ? (
                            <Button size="small" onClick={onRetry}>
                                Retry
                            </Button>
                        ) : undefined
                    }
                >
                    {error} {batches.length ? 'Showing the last available evaluations.' : ''}
                </Alert>
            )}
            {loading ? (
                <Box role="status" aria-label="Loading evaluations">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} height={66} sx={{ bgcolor: 'action.hover' }} />
                    ))}
                </Box>
            ) : (
                <Table aria-label="Evaluation history" sx={engineTableSx}>
                    <TableHead>
                        <TableRow>
                            <TableCell>Submission</TableCell>
                            <TableCell sx={{ width: 190, display: { xs: 'none', sm: 'table-cell' } }}>Status</TableCell>
                            <TableCell align="right" sx={{ width: 140, display: { xs: 'none', md: 'table-cell' } }}>
                                Raw Dice ↑
                            </TableCell>
                            <TableCell sx={{ width: 42 }}>
                                <Box
                                    component="span"
                                    sx={{
                                        position: 'absolute',
                                        width: '1px',
                                        height: '1px',
                                        overflow: 'hidden',
                                        clipPath: 'inset(50%)',
                                    }}
                                >
                                    Details
                                </Box>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map((batch) => {
                            const status = evaluationStatus(batch, uploadErrors);
                            const Icon =
                                status.kind === 'complete'
                                    ? CheckCheck
                                    : status.kind === 'attention'
                                      ? CircleAlert
                                      : Clock3;
                            const done =
                                batch.files?.filter(
                                    (file) => ['complete', 'archiving'].includes(file.status) || file.storageRecovery
                                ).length || 0;
                            const score = batch.status === 'complete' ? batch.summary?.raw?.dice : undefined;
                            return (
                                <TableRow key={batch.id} hover>
                                    <TableCell component="th" scope="row" sx={{ minWidth: 0 }}>
                                        <Button
                                            onClick={() => onOpen(batch.id)}
                                            sx={{
                                                p: 0,
                                                minWidth: 0,
                                                textTransform: 'none',
                                                fontWeight: 650,
                                                color: 'text.primary',
                                                textAlign: 'left',
                                                overflowWrap: 'anywhere',
                                            }}
                                        >
                                            {batch.team}
                                        </Button>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{
                                                display: 'block',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {batch.description || 'No method description'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" display="block" mt={0.3}>
                                            {new Date(batch.createdAt).toLocaleString([], {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}{' '}
                                            · {batch.fileCount} files
                                        </Typography>
                                        <ImageInspectButton batch={batch} />
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            gap={0.75}
                                            sx={{ display: { xs: 'flex', sm: 'none' }, color: status.color, mt: 1 }}
                                        >
                                            <Icon size={14} />
                                            <Typography variant="caption" fontWeight={600}>
                                                {status.label}
                                            </Typography>
                                            {status.kind === 'active' && (
                                                <Typography variant="caption" color="text.secondary">
                                                    · {done}/{batch.fileCount}
                                                </Typography>
                                            )}
                                        </Stack>
                                    </TableCell>
                                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                                        <Stack
                                            direction="row"
                                            alignItems="center"
                                            gap={0.75}
                                            sx={{ color: status.color }}
                                        >
                                            <Icon size={15} style={{ flexShrink: 0 }} />
                                            <Typography variant="caption" fontWeight={600}>
                                                {status.label}
                                            </Typography>
                                        </Stack>
                                        {status.kind === 'active' && (
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                display="block"
                                                mt={0.75}
                                            >
                                                {done} / {batch.fileCount} evaluated
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{
                                            display: { xs: 'none', md: 'table-cell' },
                                            fontVariantNumeric: 'tabular-nums',
                                        }}
                                    >
                                        <Typography variant="body2" fontWeight={600}>
                                            {scoreValue(score) === undefined ? '—' : formatMetric(score?.mean)}
                                        </Typography>
                                        {scoreValue(score) !== undefined && (
                                            <Typography variant="caption" color="text.secondary">
                                                ± {formatMetric(score?.std)}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ px: '0 !important' }}>
                                        <IconButton
                                            size="small"
                                            aria-label={`Open evaluation for ${batch.team} submitted ${new Date(batch.createdAt).toLocaleString()}`}
                                            onClick={() => onOpen(batch.id)}
                                        >
                                            <ChevronRight size={17} />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            )}
            {!rows.length && !loading && !error && (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                    <History size={26} color="#718096" />
                    <Typography fontWeight={600} mt={1}>
                        {batches.length ? 'No matching evaluations' : 'Your first evaluation starts here'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {batches.length
                            ? 'Try a different status or search term.'
                            : 'Download the benchmark, run your method, then start a new submission.'}
                    </Typography>
                    {batches.length > 0 && (
                        <Button
                            onClick={() => {
                                setSearch('');
                                onFilterChange('all');
                            }}
                        >
                            Clear filters
                        </Button>
                    )}
                </Box>
            )}
            {!!matching.length && (
                <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2}>
                    <Typography variant="caption" color="text.secondary">
                        Showing {rows.length} of {matching.length} evaluations · Newest first
                    </Typography>
                    {matching.length > limit && (
                        <Button size="small" onClick={() => setLimit(limit + 10)}>
                            Show more
                        </Button>
                    )}
                </Stack>
            )}
        </Box>
    );
}
