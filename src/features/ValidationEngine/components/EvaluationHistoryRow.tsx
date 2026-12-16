import { Button, IconButton, Stack, TableCell, TableRow, Typography } from '@mui/material';
import { CheckCheck, ChevronRight, CircleAlert, Clock3 } from 'lucide-react';
import { Batch, formatMetric } from '@/domains/validation/validationEngine';
import { evaluationStatus, scoreValue } from '@/domains/validation/enginePresentation';
import ImageInspectButton from './ImageInspectButton';

export default function EvaluationHistoryRow({
    batch,
    uploadErrors,
    onOpen,
}: {
    batch: Batch;
    uploadErrors: Record<string, string>;
    onOpen: (id: string) => void;
}) {
    const status = evaluationStatus(batch, uploadErrors);
    const Icon = status.kind === 'complete' ? CheckCheck : status.kind === 'attention' ? CircleAlert : Clock3;
    const done =
        batch.files?.filter((file) => ['complete', 'archiving'].includes(file.status) || file.storageRecovery).length ||
        0;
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
                <Stack direction="row" alignItems="center" gap={0.75} sx={{ color: status.color }}>
                    <Icon size={15} style={{ flexShrink: 0 }} />
                    <Typography variant="caption" fontWeight={600}>
                        {status.label}
                    </Typography>
                </Stack>
                {status.kind === 'active' && (
                    <Typography variant="caption" color="text.secondary" display="block" mt={0.75}>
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
}
