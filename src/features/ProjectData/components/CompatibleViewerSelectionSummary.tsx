import { Alert, Chip, Stack } from '@mui/material';
import { formatBytes } from '@/features/ProjectData/compatibleViewerScene';

interface CompatibleViewerSelectionSummaryProps {
    group: string;
    size: { bytes: number; unknown: number };
}

export default function CompatibleViewerSelectionSummary({ group, size }: CompatibleViewerSelectionSummaryProps) {
    return (
        <>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip label={`Subject ${group || 'missing'}`} sx={{ bgcolor: 'background.paper', fontWeight: 600 }} />
                <Chip
                    label={`${formatBytes(size.bytes)} selected${size.unknown ? ` + ${size.unknown} unknown sizes` : ''}`}
                    variant="outlined"
                />
            </Stack>
            {size.bytes >= 2 * 1024 ** 3 && (
                <Alert severity="warning">
                    Large selection: {formatBytes(size.bytes)}. This selection may be slow to display. Try opening fewer
                    files at once.
                </Alert>
            )}
            {size.unknown > 0 && (
                <Alert severity="info">
                    Some file sizes are unavailable. Exact sizes will be verified before preparing files.
                </Alert>
            )}
        </>
    );
}
