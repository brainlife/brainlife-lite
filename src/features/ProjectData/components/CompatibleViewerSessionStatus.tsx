import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { WorkerPreflight } from '@/domains/task/taskQueries';
import { formatBytes } from '@/features/ProjectData/compatibleViewerScene';

interface CompatibleViewerSessionStatusProps {
    url: string;
    error: string;
    progress: string;
    compatibilityWarnings: string[];
    workerPreflight: WorkerPreflight | null | undefined;
}

export default function CompatibleViewerSessionStatus({
    url,
    error,
    progress,
    compatibilityWarnings,
    workerPreflight,
}: CompatibleViewerSessionStatusProps) {
    return (
        <>
            {!!compatibilityWarnings.length && (
                <Box sx={{ flexShrink: 0, maxHeight: '20vh', overflow: 'auto', my: 1 }}>
                    {compatibilityWarnings.map((warning) => (
                        <Alert key={warning} severity="warning" sx={{ mb: 1 }}>
                            {warning}
                        </Alert>
                    ))}
                </Box>
            )}
            {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            )}
            {!!progress && (
                <Typography role="status" variant="body2" sx={{ my: 1 }}>
                    {progress}
                </Typography>
            )}
            {workerPreflight && (
                <Box sx={url ? { flexShrink: 0, maxHeight: '25vh', overflow: 'auto' } : { my: 2 }}>
                    <Accordion disableGutters elevation={0} slotProps={{ transition: { unmountOnExit: true } }}>
                        <AccordionSummary
                            expandIcon={<ChevronDown size={18} />}
                            aria-controls="combo-session-details"
                            id="combo-session-details-heading"
                        >
                            <Typography variant="subtitle2">Session details</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography variant="body2" color="text.secondary">
                                {formatBytes(workerPreflight.availableMemoryBytes)} available memory ·{' '}
                                {formatBytes(workerPreflight.diskAvailableBytes)} available temporary storage
                            </Typography>
                            <Typography variant="body2">
                                {formatBytes(workerPreflight.mountedBytes)} accessed directly ·{' '}
                                {formatBytes(workerPreflight.cachedBytes)} already downloaded ·{' '}
                                {formatBytes(workerPreflight.downloadBytes)} to download
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {workerPreflight.warnings.map((warning) => (
                        <Alert key={warning} severity="warning" sx={{ mt: 1 }}>
                            {warning}
                        </Alert>
                    ))}
                </Box>
            )}
        </>
    );
}
