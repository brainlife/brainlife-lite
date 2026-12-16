import {
    Alert,
    Box,
    Button,
    Chip,
    Drawer,
    IconButton,
    LinearProgress,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { X } from 'lucide-react';
import { ReactNode } from 'react';
import { Batch, Submission } from '@/domains/validation/validationEngine';
import { fileLabels } from '@/domains/validation/evaluationProgress.helpers';
import type { EvaluationActivityView } from '@/domains/validation/evaluationProgress.helpers';
import type { useRetryBatchStorage } from '@/domains/validation/useRetryBatchStorage';

export default function ActivityFilesDrawer({
    open,
    onClose,
    batch,
    view,
    busy,
    retry,
    progress,
    uploadErrors,
    resume,
    search,
    onSearchChange,
    issuesOnly,
    onIssuesOnlyChange,
}: {
    open: boolean;
    onClose: () => void;
    batch?: Batch;
    view: EvaluationActivityView;
    busy: boolean;
    retry: ReturnType<typeof useRetryBatchStorage>;
    progress: Record<string, number>;
    uploadErrors: Record<string, string>;
    resume: (file: Submission) => ReactNode;
    search: string;
    onSearchChange: (value: string) => void;
    issuesOnly: boolean;
    onIssuesOnlyChange: (value: boolean) => void;
}) {
    const { files, issues, done, failed, storageStopped } = view;
    const { retryingId, retryError, retryStorage } = retry;
    const visible = files.filter(
        (file) =>
            (!issuesOnly || issues.some((issue) => issue.id === file.id)) &&
            file.filename.toLowerCase().includes(search.toLowerCase())
    );
    return (
        <Drawer
            sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
            anchor="right"
            open={open}
            onClose={() => onClose()}
            PaperProps={{
                sx: {
                    width: { xs: '100%', sm: 600 },
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    p: 3,
                    bgcolor: 'background.paper',
                    color: 'text.primary',
                },
            }}
        >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ flexShrink: 0 }}>
                <Box>
                    <Typography variant="h6" fontWeight={700}>
                        Submission files
                    </Typography>
                    <Typography variant="body2" color="text.primary">
                        {batch?.team} · {done} of {batch?.fileCount} evaluated
                    </Typography>
                </Box>
                <IconButton aria-label="Close file details" onClick={() => onClose()}>
                    <X />
                </IconButton>
            </Stack>
            {batch?.storageRecovery?.canRetry && (
                <Button
                    variant="contained"
                    size="small"
                    disabled={busy || !!retryingId}
                    onClick={() => void retryStorage()}
                    sx={{ mt: 2, alignSelf: 'flex-start', flexShrink: 0 }}
                >
                    {retryingId === batch.id ? 'Requesting retry…' : 'Retry saving results'}
                </Button>
            )}
            {retryError && retryError.id === batch?.id && (
                <Alert severity="error" sx={{ mt: 2, flexShrink: 0 }}>
                    {retryError.message}
                </Alert>
            )}
            {batch && (failed || storageStopped) && (
                <Typography variant="caption" sx={{ mt: 1, overflowWrap: 'anywhere', flexShrink: 0 }}>
                    Submission ID for support:{' '}
                    <Box component="code" sx={{ userSelect: 'all' }}>
                        {batch.id}
                    </Box>
                </Typography>
            )}
            <TextField
                size="small"
                label="Find a file"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                sx={{ mt: 3, mb: 2, flexShrink: 0 }}
            />
            <Stack direction="row" gap={1} mb={2} sx={{ flexShrink: 0 }}>
                <Chip
                    label={`All files (${files.length})`}
                    variant={issuesOnly ? 'outlined' : 'filled'}
                    onClick={() => onIssuesOnlyChange(false)}
                />
                <Chip
                    label={`Needs attention (${issues.length})`}
                    variant={issuesOnly ? 'filled' : 'outlined'}
                    onClick={() => onIssuesOnlyChange(true)}
                />
            </Stack>
            <Stack spacing={1.5} sx={{ flex: 1, overflowY: 'auto', minHeight: 0, pb: 1 }}>
                {visible.map((file) => (
                    <Paper key={file.id} variant="outlined" sx={{ p: 2, borderRadius: 2, flexShrink: 0 }}>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                            <Typography variant="caption" color="text.secondary">
                                sub-{file.filenameSubject || file.subject}
                            </Typography>
                            <Chip
                                size="small"
                                label={
                                    file.storageRecovery &&
                                    ['waiting', 'retrying', 'ready'].includes(file.storageRecovery.state)
                                        ? 'Retrying storage'
                                        : fileLabels[file.status] || 'In progress'
                                }
                                color={
                                    file.status === 'complete'
                                        ? 'success'
                                        : ['failed', 'needs_attention'].includes(file.status) || uploadErrors[file.id]
                                          ? 'error'
                                          : 'default'
                                }
                            />
                        </Stack>
                        <Typography variant="body2" sx={{ overflowWrap: 'anywhere', my: 1 }}>
                            {file.filename}
                        </Typography>
                        {file.status === 'awaiting_upload' && progress[file.id] !== undefined && (
                            <>
                                <LinearProgress
                                    variant="determinate"
                                    value={progress[file.id]}
                                    aria-label={`Upload progress for ${file.filename}`}
                                />
                                <Typography variant="caption">
                                    {progress[file.id] === 100 ? 'Finishing upload…' : `Uploaded ${progress[file.id]}%`}
                                </Typography>
                            </>
                        )}
                        {(uploadErrors[file.id] || ['failed', 'needs_attention'].includes(file.status)) && (
                            <Alert severity="error" sx={{ mt: 1 }}>
                                {uploadErrors[file.id] || file.message || 'An administrator can help with this file.'}
                            </Alert>
                        )}
                        {file.storageRecovery &&
                            ['waiting', 'retrying', 'ready'].includes(file.storageRecovery.state) && (
                                <Typography variant="body2" color="text.secondary">
                                    Evaluation complete. We’re retrying result storage; no new upload is needed.
                                </Typography>
                            )}
                        {resume(file)}
                    </Paper>
                ))}
                {!visible.length && (
                    <Typography color="text.secondary" py={3}>
                        No files match this view.
                    </Typography>
                )}
            </Stack>
        </Drawer>
    );
}
