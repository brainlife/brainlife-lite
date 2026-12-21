import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    FormControlLabel,
    LinearProgress,
    Stack,
    Switch,
    Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnosticEvidence } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { getJobStatusColor, getLogStatusText } from '@/domains/awsBatch/awsBatchTask.helpers';
import { apiError, MAX_LOG_EVENTS } from '@/domains/awsBatch/useAwsBatchLogs';
import { useAwsBatchTask } from '@/domains/awsBatch/useAwsBatchTask';
import { canRequestAwsTaskData, getTaskDependencyFailure } from '@/domains/task/Task.helpers';
import AwsBatchLogOutput from './AwsBatchLogOutput';

interface Props {
    task: ITask;
    logTarget?: ITaskDiagnosticEvidence;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

export default function AwsBatchTask(props: Props) {
    if (!props.task.aws_job_id || getTaskDependencyFailure(props.task)) return null;
    if (!canRequestAwsTaskData(props.task)) {
        return (
            <Typography variant="body2" color="text.secondary">
                AWS logs are unavailable because this task’s compute resource or run details are missing.
            </Typography>
        );
    }
    return <AwsBatchRun key={`${props.task._id}:${props.task.aws_job_id}`} {...props} />;
}

function AwsBatchRun({ task, logTarget, runInvalidated = false, onRunInvalidated }: Props) {
    const {
        expanded,
        setExpanded,
        paused,
        follow,
        setFollow,
        feedback,
        viewport,
        errorLine,
        logs,
        focusedLog,
        invalid,
        job,
        details,
        jobError,
        streaming,
        refreshable,
        handleLogCopy,
        handleLogDownload,
        handleBackToCloudWatch,
        handleRefresh,
        handlePauseToggle,
    } = useAwsBatchTask({ task, logTarget, runInvalidated, onRunInvalidated });
    return (
        <Accordion expanded={expanded} onChange={(_, value) => setExpanded(value)} disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ChevronDown />}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2">AWS Batch · CloudWatch logs</Typography>
                    {details && <Chip size="small" label={details.status} color={getJobStatusColor(details.status)} />}
                </Stack>
            </AccordionSummary>
            <AccordionDetails>
                <Stack spacing={1.5} sx={{ minWidth: 0 }}>
                    <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                        Job ID: {task.aws_job_id}
                    </Typography>
                    {job.isLoading && <Typography variant="body2">Loading AWS job details…</Typography>}
                    {jobError && (
                        <Alert
                            severity={apiError(job.error).status === 404 ? 'info' : 'warning'}
                            action={
                                jobError.retryable && !refreshable ? (
                                    <Button onClick={() => void job.refetch()}>Retry job details</Button>
                                ) : undefined
                            }
                        >
                            {jobError.message}
                        </Alert>
                    )}
                    {details && (
                        <>
                            {details.statusReason && <Typography variant="body2">{details.statusReason}</Typography>}
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                                {details.vcpus != null && <Chip size="small" label={`${details.vcpus} vCPU`} />}
                                {details.memory != null && (
                                    <Chip size="small" label={`${(details.memory / 1024).toFixed(1)} GiB RAM`} />
                                )}
                                {details.exitCode != null && (
                                    <Chip
                                        size="small"
                                        color={details.exitCode === 0 ? 'success' : 'error'}
                                        label={`Exit code ${details.exitCode}`}
                                    />
                                )}
                            </Stack>
                            {details.exitReason && <Alert severity="error">{details.exitReason}</Alert>}
                            <Box>
                                {(['createdAt', 'startedAt', 'stoppedAt'] as const).map((field, index) =>
                                    details[field] ? (
                                        <Typography key={field} variant="caption" display="block">
                                            {['Created', 'Started', 'Stopped'][index]}:{' '}
                                            {new Date(details[field]!).toLocaleString()}
                                        </Typography>
                                    ) : null
                                )}
                            </Box>
                        </>
                    )}
                    {invalid ? (
                        <Alert severity="warning">
                            This task has a newer run. Refresh the task to view its current logs.
                        </Alert>
                    ) : focusedLog.target ? (
                        <>
                            <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                                {focusedLog.target.path}
                                {focusedLog.data && focusedLog.target.line !== undefined
                                    ? ` · line ${focusedLog.target.line}`
                                    : ''}
                            </Typography>
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                                <Button size="small" onClick={handleBackToCloudWatch}>
                                    Back to CloudWatch
                                </Button>
                                {!!focusedLog.data?.text && !focusedLog.data.binary && (
                                    <Button size="small" onClick={() => void handleLogCopy()}>
                                        Copy excerpt
                                    </Button>
                                )}
                                {focusedLog.data && (
                                    <Button
                                        size="small"
                                        disabled={focusedLog.downloading}
                                        onClick={() => void focusedLog.download()}
                                    >
                                        Download log
                                    </Button>
                                )}
                            </Stack>
                            {focusedLog.loading && <LinearProgress aria-label="Loading log excerpt" />}
                            {focusedLog.error && (
                                <Alert
                                    severity="warning"
                                    action={
                                        focusedLog.retryable ? (
                                            <Button onClick={() => void focusedLog.refresh()}>Retry</Button>
                                        ) : undefined
                                    }
                                >
                                    {focusedLog.error}
                                </Alert>
                            )}
                            {focusedLog.downloadError && <Alert severity="warning">{focusedLog.downloadError}</Alert>}
                            {focusedLog.data?.truncated && (
                                <Typography variant="caption">
                                    Showing a log excerpt starting at byte {focusedLog.data.offset.toLocaleString()}.
                                    Download log for the complete file.
                                </Typography>
                            )}
                            {focusedLog.target.text.trim() &&
                                focusedLog.lines &&
                                !focusedLog.lines.some((line) => line.highlighted) && (
                                    <Alert severity="info">
                                        The selected log line is outside this excerpt or could not be matched.
                                    </Alert>
                                )}
                            {feedback && (
                                <Typography role="status" variant="caption">
                                    {feedback}
                                </Typography>
                            )}
                        </>
                    ) : (
                        <>
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
                                {streaming && (
                                    <Button size="small" onClick={handlePauseToggle}>
                                        {paused ? 'Resume' : 'Pause'}
                                    </Button>
                                )}
                                {refreshable && (
                                    <Button size="small" disabled={paused} onClick={handleRefresh}>
                                        Refresh
                                    </Button>
                                )}
                                {!!logs.events.length && (
                                    <>
                                        <Button size="small" onClick={() => void handleLogCopy()}>
                                            Copy loaded logs
                                        </Button>
                                        <Button size="small" onClick={handleLogDownload}>
                                            Download loaded logs
                                        </Button>
                                    </>
                                )}
                                {streaming && (
                                    <FormControlLabel
                                        label="Follow logs"
                                        control={
                                            <Switch
                                                size="small"
                                                checked={follow}
                                                onChange={(_, value) => setFollow(value)}
                                            />
                                        }
                                    />
                                )}
                            </Stack>
                            {!logs.error && (
                                <Typography variant="caption" role="status">
                                    {getLogStatusText(paused, logs.phase, logs.events.length > 0)}
                                </Typography>
                            )}
                            {logs.phase === 'loading' && !paused && <LinearProgress />}
                            {logs.error && (
                                <Alert
                                    severity={logs.phase === 'error' ? 'error' : 'info'}
                                    action={
                                        logs.canRetry ? (
                                            <Button color="inherit" disabled={paused} onClick={logs.refresh}>
                                                Retry
                                            </Button>
                                        ) : undefined
                                    }
                                >
                                    {logs.error}
                                </Alert>
                            )}
                            {feedback && (
                                <Typography role="status" variant="caption">
                                    {feedback}
                                </Typography>
                            )}
                            {logs.truncated && (
                                <Alert severity="info">
                                    Showing the latest {MAX_LOG_EVENTS.toLocaleString()} loaded events. Copy and
                                    download include only these events.
                                </Alert>
                            )}
                            {logs.stream && (
                                <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                                    Stream: {logs.stream}
                                </Typography>
                            )}
                        </>
                    )}
                    {(invalid || focusedLog.data || (logs.events.length > 0 && !focusedLog.target)) && (
                        <AwsBatchLogOutput
                            viewport={viewport}
                            errorLine={errorLine}
                            events={logs.events}
                            selected={!!focusedLog.target}
                            lines={focusedLog.lines}
                            binary={focusedLog.data?.binary}
                            loading={focusedLog.loading}
                            invalid={invalid}
                            onFollow={setFollow}
                        />
                    )}
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}
