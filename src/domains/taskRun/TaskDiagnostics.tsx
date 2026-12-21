import { useState } from 'react';
import { Alert, AlertTitle, Box, Button, Collapse, Stack, Typography } from '@mui/material';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnosticEvidence } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { canRequestAwsTaskData } from '@/domains/task/Task.helpers';
import { useTaskDiagnostics } from '@/domains/taskDiagnostic/useTaskDiagnostics';

interface TaskDiagnosticsProps {
    task: ITask;
    onOpenEvidence?: (evidence: ITaskDiagnosticEvidence) => void;
    onOpenLogs?: () => void;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

export default function TaskDiagnostics(props: TaskDiagnosticsProps) {
    const { task } = props;
    if (task.status !== ETaskStatus.FAILED || !canRequestAwsTaskData(task)) return null;
    return <TaskRunDiagnostics key={`${task._id}:${task.aws_job_id}`} {...props} />;
}

function TaskRunDiagnostics({
    task,
    onOpenEvidence,
    onOpenLogs,
    runInvalidated,
    onRunInvalidated,
}: TaskDiagnosticsProps) {
    const [showEvidence, setShowEvidence] = useState(false);
    const state = useTaskDiagnostics(task, runInvalidated, onRunInvalidated);
    const summary = state.diagnosticsData?.summary;
    const evidence = state.available ? summary?.evidence ?? [] : [];
    const primaryEvidence = evidence[0];
    const detailedLog = state.available ? summary?.detailedLog : undefined;

    if (state.verificationError) {
        return (
            <Typography variant="caption" color="text.secondary" role="status">
                Task details changed. Refresh the task to load the current run.
            </Typography>
        );
    }

    if (state.diagnostics.error) {
        return (
            <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="caption" color="text.secondary" role="status">
                    Additional failure details are unavailable.
                </Typography>
                {state.canRetry && (
                    <Button size="small" disabled={state.diagnostics.isFetching} onClick={() => void state.refresh()}>
                        Retry
                    </Button>
                )}
            </Stack>
        );
    }

    if (!summary) {
        if (!state.diagnostics.isLoading && task.status_msg?.trim()) return null;
        return (
            <Typography variant="caption" color="text.secondary" role="status">
                {state.diagnostics.isLoading
                    ? 'Checking failure details…'
                    : 'No additional failure details are available for this run.'}
            </Typography>
        );
    }

    return (
        <Alert severity={summary.kind !== 'unknown' ? 'error' : 'warning'}>
            <AlertTitle>{summary.title}</AlertTitle>
            <Stack spacing={1}>
                <Typography variant="body2">{summary.detail}</Typography>
                {!!summary.nextSteps.length && (
                    <Box component="ul" sx={{ pl: 2, m: 0 }}>
                        {summary.nextSteps.map((step) => (
                            <Typography key={step} component="li" variant="body2">
                                {step}
                            </Typography>
                        ))}
                    </Box>
                )}
                {primaryEvidence && (
                    <Stack spacing={0.5}>
                        <Typography variant="caption">
                            {summary.lastStep ? 'Last recorded step' : 'Reported log message'}
                        </Typography>
                        <Typography
                            component="code"
                            variant="body2"
                            sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                        >
                            {primaryEvidence.text}
                        </Typography>
                        <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                            {primaryEvidence.path}
                            {primaryEvidence.line ? `:${primaryEvidence.line}` : ''}
                        </Typography>
                    </Stack>
                )}
                {(primaryEvidence || detailedLog) && onOpenEvidence ? (
                    <>
                        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                            {primaryEvidence && (
                                <Button
                                    size="small"
                                    color="inherit"
                                    variant="outlined"
                                    onClick={() => onOpenEvidence(primaryEvidence)}
                                >
                                    {summary.lastStep ? 'View failure context' : 'Jump to error'}
                                </Button>
                            )}
                            {detailedLog && (
                                <Button size="small" color="inherit" onClick={() => onOpenEvidence(detailedLog)}>
                                    Open detailed log
                                </Button>
                            )}
                            {evidence.length > 1 && (
                                <Button
                                    size="small"
                                    color="inherit"
                                    aria-expanded={showEvidence}
                                    onClick={() => setShowEvidence(!showEvidence)}
                                >
                                    {showEvidence ? 'Hide related logs' : 'Related logs'}
                                </Button>
                            )}
                        </Stack>
                        {evidence.length > 1 && (
                            <Collapse in={showEvidence} unmountOnExit>
                                <Stack alignItems="flex-start">
                                    {evidence.slice(1).map((item, index) => (
                                        <Button
                                            key={`${item.path}:${index}`}
                                            size="small"
                                            color="inherit"
                                            onClick={() => onOpenEvidence(item)}
                                        >
                                            {item.path}
                                            {item.line ? `:${item.line}` : ''}
                                        </Button>
                                    ))}
                                </Stack>
                            </Collapse>
                        )}
                    </>
                ) : (
                    onOpenLogs && (
                        <Box>
                            <Button size="small" color="inherit" onClick={onOpenLogs}>
                                Open logs
                            </Button>
                        </Box>
                    )
                )}
            </Stack>
        </Alert>
    );
}
