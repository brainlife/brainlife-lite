import { Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { Ban, CheckCircle2, X, XCircle } from 'lucide-react';
import { ITaskStatus } from '../contexts/AssistantContext.types';

const STATUS_META: Record<ITaskStatus['status'], { color: string; label: string }> = {
    pending: { color: '#93c5fd', label: 'running' },
    completed: { color: '#86efac', label: 'completed' },
    failed: { color: '#fca5a5', label: 'failed' },
    cancelled: { color: '#d1d5db', label: 'cancelled' },
};

function StatusIcon({ status }: { status: ITaskStatus['status'] }) {
    if (status === 'completed') return <CheckCircle2 size={14} color={STATUS_META.completed.color} />;
    if (status === 'failed') return <XCircle size={14} color={STATUS_META.failed.color} />;
    if (status === 'cancelled') return <Ban size={14} color={STATUS_META.cancelled.color} />;
    return <CircularProgress size={12} sx={{ color: STATUS_META.pending.color }} />;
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1 }}>
            {tasks.map((task) => {
                const meta = STATUS_META[task.status] ?? STATUS_META.pending;
                return (
                    <Box
                        key={task.job_id}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: 1.5,
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderLeft: `3px solid ${meta.color}`,
                            backgroundColor: 'rgba(255, 255, 255, 0.03)',
                        }}
                    >
                        <StatusIcon status={task.status} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: '0.76rem',
                                        fontWeight: 600,
                                        color: 'rgba(255, 255, 255, 0.92)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {task.label}
                                </Typography>
                                <Typography sx={{ fontSize: '0.66rem', fontWeight: 700, color: meta.color }}>
                                    {meta.label}
                                </Typography>
                                {task.status === 'pending' && task.check_attempts > 0 && (
                                    <Typography
                                        sx={{ fontSize: '0.64rem', color: 'rgba(255, 255, 255, 0.6)', opacity: 0.7 }}
                                    >
                                        check #{task.check_attempts}
                                    </Typography>
                                )}
                            </Box>
                            <Typography
                                sx={{
                                    fontSize: '0.64rem',
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    opacity: 0.7,
                                    fontFamily: 'monospace',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {task.tool_name}
                                {task.kind ? ` · ${task.kind}` : ''}
                            </Typography>
                            {task.status_text && (
                                <Typography
                                    sx={{
                                        fontSize: '0.68rem',
                                        color: 'rgba(255, 255, 255, 0.6)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        mt: 0.25,
                                    }}
                                >
                                    {task.status_text}
                                </Typography>
                            )}
                            {task.status === 'failed' && task.error && (
                                <Typography
                                    sx={{
                                        fontSize: '0.68rem',
                                        color: STATUS_META.failed.color,
                                        whiteSpace: 'pre-wrap',
                                        wordBreak: 'break-word',
                                        mt: 0.25,
                                    }}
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
                                sx={{ color: 'rgba(255, 255, 255, 0.6)', p: 0.25 }}
                            >
                                <Ban size={13} />
                            </IconButton>
                        ) : (
                            <IconButton
                                size="small"
                                aria-label={`Dismiss ${task.label}`}
                                onClick={() => onDismiss(task.job_id)}
                                sx={{ color: 'rgba(255, 255, 255, 0.6)', p: 0.25 }}
                            >
                                <X size={13} />
                            </IconButton>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
}

export default TaskStatusBar;
