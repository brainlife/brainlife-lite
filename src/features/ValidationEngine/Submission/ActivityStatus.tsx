import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { Check, CheckCheck, CircleAlert, FolderCheck, Layers3, Settings, Upload } from 'lucide-react';
import { Batch } from '@/domains/validation/validationEngine';
import type { EvaluationActivityView } from '@/features/ValidationEngine/evaluationProgress.helpers';
import type { RetryBatchStorage } from '@/features/ValidationEngine/Submission/useRetryBatchStorage';

const phases = [
    { label: 'Upload', icon: Upload },
    { label: 'Check', icon: FolderCheck },
    { label: 'Evaluate', icon: Settings },
    { label: 'Combine', icon: Layers3 },
    { label: 'Results', icon: CheckCheck },
];
const motion = {
    '@keyframes engineRotate': { to: { transform: 'rotate(360deg)' } },
    animation: 'engineRotate 9s linear infinite',
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
};

function statusBackground(failed: boolean, complete: boolean) {
    if (failed) return 'error.main';
    return complete ? 'success.main' : 'action.hover';
}

function stageBackground(index: number, phase: number, failed: boolean) {
    if (index < phase) return 'success.main';
    if (index > phase) return 'action.hover';
    return failed ? 'error.main' : 'primary.main';
}

function StatusIcon({ failed, complete, working }: { failed: boolean; complete: boolean; working: boolean }) {
    if (failed) return <CircleAlert size={25} />;
    if (complete) return <CheckCheck size={27} />;
    return (
        <Box sx={working ? motion : {}}>
            <Settings size={28} />
        </Box>
    );
}

export default function ActivityStatus({
    batch,
    view,
    busy,
    retry,
}: {
    batch?: Batch;
    view: EvaluationActivityView;
    busy: boolean;
    retry: RetryBatchStorage;
}) {
    const { failed, complete, waiting, storageStopped, phase, title, subtitle } = view;
    const { retryingId, retryError, retryStorage } = retry;
    return (
        <>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ py: 3 }}>
                <Box
                    sx={{
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: statusBackground(failed, complete),
                        color: failed || complete ? 'white' : 'primary.main',
                    }}
                >
                    <StatusIcon failed={failed} complete={complete} working={!!batch && !waiting} />
                </Box>
                <Box minWidth={0} role="status" aria-live="polite">
                    <Typography fontWeight={750} fontSize="1.15rem">
                        {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {subtitle}
                    </Typography>
                </Box>
            </Stack>
            {failed && batch?.message && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {batch.message}
                </Alert>
            )}
            {batch?.storageRecovery?.canRetry && (
                <Button
                    variant="contained"
                    size="small"
                    disabled={busy || !!retryingId}
                    onClick={() => void retryStorage()}
                    sx={{ mb: 2 }}
                >
                    {retryingId === batch.id ? 'Requesting retry…' : 'Retry saving results'}
                </Button>
            )}
            {retryError && retryError.id === batch?.id && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {retryError?.message}
                </Alert>
            )}
            {batch && (failed || storageStopped) && (
                <Typography variant="caption" component="p" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                    Submission ID for support:{' '}
                    <Box component="code" sx={{ userSelect: 'all' }}>
                        {batch.id}
                    </Box>
                </Typography>
            )}
            {!complete && (
                <Box
                    component="ol"
                    aria-label="Evaluation stages"
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                        listStyle: 'none',
                        p: 0,
                        m: 0,
                    }}
                >
                    {phases.map(({ label, icon: Icon }, index) => (
                        <Box
                            component="li"
                            key={label}
                            aria-current={phase === index && !complete ? 'step' : undefined}
                            sx={{
                                textAlign: 'center',
                                position: 'relative',
                                '&:not(:last-child)::after': {
                                    content: '""',
                                    position: 'absolute',
                                    height: 2,
                                    bgcolor: index < phase ? 'success.light' : 'divider',
                                    left: 'calc(50% + 21px)',
                                    right: 'calc(-50% + 21px)',
                                    top: 18,
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    position: 'relative',
                                    zIndex: 1,
                                    mx: 'auto',
                                    display: 'grid',
                                    placeItems: 'center',
                                    width: 38,
                                    height: 38,
                                    borderRadius: '50%',
                                    bgcolor: complete ? 'success.main' : stageBackground(index, phase, failed),
                                    color: complete || index <= phase ? 'white' : 'text.secondary',
                                }}
                            >
                                {complete || index < phase ? <Check size={18} /> : <Icon size={18} />}
                            </Box>
                            <Typography
                                variant="caption"
                                sx={{
                                    display: 'block',
                                    mt: 1,
                                    fontWeight: index === phase ? 700 : 500,
                                    fontSize: { xs: '0.65rem', sm: '0.75rem' },
                                }}
                            >
                                {label}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}
        </>
    );
}
