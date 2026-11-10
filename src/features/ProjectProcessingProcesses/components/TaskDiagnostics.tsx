import { useState } from 'react';
import { Alert, AlertTitle, Box, Button, Collapse, Stack, Typography } from '@mui/material';
import { ETaskStatus, ITask } from '@models/Instance.model';
import { ITaskDiagnosticEvidence } from '@models/TaskDiagnostics.model';
import { useTaskDiagnostics } from '../hooks/useTaskDiagnostics';

interface TaskDiagnosticsProps {
    task: ITask;
    onOpenEvidence?: (evidence: ITaskDiagnosticEvidence) => void;
    onOpenLogs?: () => void;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

export default function TaskDiagnostics(props: TaskDiagnosticsProps) {
    const { task } = props;
    if (task.status !== ETaskStatus.FAILED || !task._id || !task.aws_job_id) return null;
    return (
        <TaskRunDiagnostics
            key={`${task._id}:${task.aws_job_id}`}
            {...props}
            taskId={task._id}
            runId={task.aws_job_id}
        />
    );
}

function TaskRunDiagnostics({
    task,
    taskId,
    runId,
    onOpenEvidence,
    onOpenLogs,
    runInvalidated,
    onRunInvalidated,
}: TaskDiagnosticsProps & { taskId: string; runId: string }) {
    const [showEvidence, setShowEvidence] = useState(false);
    const state = useTaskDiagnostics(taskId, runId, task.status, runInvalidated, onRunInvalidated);
    const summary = state.diagnosticsData?.summary;
    const evidence = state.available ? summary?.evidence ?? [] : [];

    if (state.verificationError) {
        return (
            <Alert severity="warning">
                This task or its logs changed. Refresh the task to load the current run. Previous failure details are
                hidden.
            </Alert>
        );
    }

    if (state.diagnostics.error) {
        return (
            <Alert
                severity="warning"
                action={
                    <Button size="small" disabled={state.diagnostics.isFetching} onClick={() => void state.refresh()}>
                        Retry
                    </Button>
                }
            >
                <AlertTitle>Failure explanation unavailable</AlertTitle>
                We couldn’t load a failure explanation. Check the CloudWatch logs below.
            </Alert>
        );
    }

    return (
        <Alert severity={summary && summary.kind !== 'unknown' ? 'error' : 'warning'}>
            <AlertTitle>{summary?.title ?? 'Task failed'}</AlertTitle>
            <Stack spacing={1}>
                <Typography variant="body2">
                    {summary?.detail ??
                        (state.diagnostics.isLoading
                            ? 'Looking for a failure explanation…'
                            : 'No specific cause was identified. Check the CloudWatch logs below for details.')}
                </Typography>
                {!!summary?.nextSteps.length && (
                    <Box component="ul" sx={{ pl: 2, m: 0 }}>
                        {summary.nextSteps.map((step) => (
                            <Typography key={step} component="li" variant="body2">
                                {step}
                            </Typography>
                        ))}
                    </Box>
                )}
                {evidence.length > 0 && onOpenEvidence ? (
                    <>
                        <Stack direction="row" spacing={1}>
                            <Button
                                size="small"
                                color="inherit"
                                variant="outlined"
                                onClick={() => onOpenEvidence(evidence[0])}
                            >
                                Jump to error
                            </Button>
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
                    <>
                        {summary && (
                            <Typography variant="body2">Check the CloudWatch logs below for more details.</Typography>
                        )}
                        {onOpenLogs && (
                            <Box>
                                <Button size="small" color="inherit" onClick={onOpenLogs}>
                                    Open logs
                                </Button>
                            </Box>
                        )}
                    </>
                )}
            </Stack>
        </Alert>
    );
}
