import { Box, CircularProgress, IconButton, Paper, Stack, Typography } from '@mui/material';
import { Ban, CheckCircle2, X, XCircle } from 'lucide-react';
import { ITaskStatus } from '../contexts/AssistantContext.types';

const STATUS_META: Record<ITaskStatus['status'], { color: string; label: string }> = {
    pending: { color: 'var(--mui-palette-info-main)', label: 'running' },
    completed: { color: 'var(--mui-palette-success-main)', label: 'completed' },
    failed: { color: 'var(--mui-palette-error-main)', label: 'failed' },
    cancelled: { color: 'var(--mui-palette-text-disabled)', label: 'cancelled' },
};

function StatusIcon({ status }: { status: ITaskStatus['status'] }) {
    if (status === 'completed') return <CheckCircle2 size={14} color={STATUS_META.completed.color} />;
    if (status === 'failed') return <XCircle size={14} color={STATUS_META.failed.color} />;
    if (status === 'cancelled') return <Ban size={14} color={STATUS_META.cancelled.color} />;
    return <CircularProgress size={12} color="info" />;
}

function TaskStatusBar({
    tasks,
    onDismiss,
    onCancel,
}: {
    tasks: ITaskStatus[];
    onDismiss: (jobId: string) => void;
    onCancel: (jobId: string) => void;
}) {
    if (tasks.length === 0) return null;

    return (
        <Stack spacing={0.5} useFlexGap sx={{ mb: 1 }}>
            {tasks.map((task) => {
                const meta = STATUS_META[task.status] ?? STATUS_META.pending;
                return (
                    <Paper
                        key={task.job_id}
                        variant="outlined"
                        sx={{ px: 1.5, py: 0.75, borderRadius: 1.5, borderLeft: `3px solid ${meta.color}` }}
                    >
                        <Stack direction="row" spacing={1} useFlexGap alignItems="center">
                            <StatusIcon status={task.status} />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Stack direction="row" spacing={1} useFlexGap alignItems="baseline">
                                    <Typography variant="body2" fontWeight={600} noWrap>
                                        {task.label}
                                    </Typography>
                                    <Typography variant="caption" fontWeight={700} color={meta.color}>
                                        {meta.label}
                                    </Typography>
                                    {task.status === 'pending' && task.check_attempts > 0 && (
                                        <Typography variant="caption" color="text.secondary">
                                            check #{task.check_attempts}
                                        </Typography>
                                    )}
                                </Stack>
                                <Typography
                                    component="div"
                                    variant="caption"
                                    color="text.secondary"
                                    fontFamily="monospace"
                                    noWrap
                                >
                                    {task.tool_name}
                                    {task.kind ? ` · ${task.kind}` : ''}
                                </Typography>
                                {task.status === 'failed' && task.error && (
                                    <Typography
                                        component="div"
                                        variant="caption"
                                        color="error"
                                        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                                    >
                                        {task.error}
                                    </Typography>
                                )}
                            </Box>
                            {task.status === 'pending' ? (
                                <IconButton
                                    size="small"
                                    aria-label={`Cancel ${task.label}`}
                                    title="Cancel"
                                    onClick={() => onCancel(task.job_id)}
                                >
                                    <Ban size={13} />
                                </IconButton>
                            ) : (
                                <IconButton
                                    size="small"
                                    aria-label={`Dismiss ${task.label}`}
                                    onClick={() => onDismiss(task.job_id)}
                                >
                                    <X size={13} />
                                </IconButton>
                            )}
                        </Stack>
                    </Paper>
                );
            })}
        </Stack>
    );
}

export default TaskStatusBar;
