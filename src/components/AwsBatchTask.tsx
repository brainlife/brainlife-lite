import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { ITaskDiagnosticEvidence } from '@models/TaskDiagnostics.model';
import { awsBatchQueries } from '@/hooks/awsBatchQueries';
import { useAwsTaskLogTarget } from '@/hooks/useAwsTaskLogTarget';
import { apiError, awsBatchRequestError, isTaskActive, MAX_LOG_EVENTS, useAwsBatchLogs } from '@/hooks/useAwsBatchLogs';

import { canRequestAwsTaskData, getTaskDependencyFailure } from '@/utils/Task.helpers';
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
    const [expanded, setExpanded] = useState(true);
    const [paused, setPaused] = useState(false);
    const [follow, setFollow] = useState(true);
    const [feedback, setFeedback] = useState('');
    const viewport = useRef<HTMLDivElement>(null);
    const errorLine = useRef<HTMLDivElement>(null);
    const [showingSavedLog, setShowingSavedLog] = useState(false);
    useEffect(() => {
        if (!isTaskActive(task.status)) setPaused(false);
    }, [task.status]);
    const logs = useAwsBatchLogs(
        task._id,
        task.status,
        expanded && !paused && !showingSavedLog && !runInvalidated,
        task.aws_job_id
    );
    const focusedLog = useAwsTaskLogTarget(
        task._id || '',
        task.aws_job_id || '',
        logTarget,
        task.status === ETaskStatus.FAILED && !runInvalidated && !logs.runChanged
    );
    const invalid = runInvalidated || logs.runChanged || focusedLog.runChanged;
    const job = useQuery({
        ...awsBatchQueries.job(task.resource_id, task.aws_job_id, task.status),
        enabled: expanded && !paused && !invalid && !!task.resource_id,
    });
    useEffect(() => {
        setShowingSavedLog(!!focusedLog.target);
        if (focusedLog.target) {
            setExpanded(true);
            setFollow(false);
            setFeedback('');
        }
    }, [focusedLog.target]);
    useEffect(() => {
        if (logs.runChanged || focusedLog.runChanged) onRunInvalidated?.();
    }, [logs.runChanged, focusedLog.runChanged, onRunInvalidated]);
    useEffect(() => {
        if (focusedLog.data && !invalid) {
            viewport.current?.focus();
            errorLine.current?.scrollIntoView?.({ block: 'center' });
        }
    }, [focusedLog.data, focusedLog.target, invalid]);
    useEffect(() => {
        if (follow && !showingSavedLog && viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
    }, [logs.events, follow, showingSavedLog]);
    const text = () =>
        focusedLog.target
            ? focusedLog.data?.text || ''
            : logs.events.map((event) => `[${new Date(event.timestamp).toISOString()}] ${event.message}`).join('\n');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text());
            setFeedback(focusedLog.target ? 'Log excerpt copied.' : 'Loaded logs copied.');
        } catch {
            setFeedback(
                focusedLog.target
                    ? 'Copy failed. Use Download log instead.'
                    : 'Copy failed. Use Download loaded logs instead.'
            );
        }
    };
    const download = () => {
        const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `aws-batch-${task.aws_job_id}.log`;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const details = invalid || job.error ? undefined : job.data;
    const jobError = job.error ? awsBatchRequestError(job.error, 'AWS job details') : undefined;
    const streaming =
        isTaskActive(task.status) &&
        !!logs.stream &&
        !['SUCCEEDED', 'FAILED'].includes(details?.status || '') &&
        (paused || logs.phase === 'live' || logs.phase === 'loading');
    const refreshable = !logs.error;
    return (
        <Accordion expanded={expanded} onChange={(_, value) => setExpanded(value)} disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ChevronDown />}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2">AWS Batch · CloudWatch logs</Typography>
                    {details && (
                        <Chip
                            size="small"
                            label={details.status}
                            color={
                                details.status === 'FAILED'
                                    ? 'error'
                                    : details.status === 'SUCCEEDED'
                                      ? 'success'
                                      : 'default'
                            }
                        />
                    )}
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
                                <Button
                                    size="small"
                                    onClick={() => {
                                        focusedLog.close();
                                        setFollow(true);
                                        setFeedback('');
                                    }}
                                >
                                    Back to CloudWatch
                                </Button>
                                {!!focusedLog.data?.text && !focusedLog.data.binary && (
                                    <Button size="small" onClick={copy}>
                                        Copy excerpt
                                    </Button>
                                )}
                                {focusedLog.data && (
                                    <Button
                                        size="small"
                                        disabled={focusedLog.downloading}
                                        onClick={focusedLog.download}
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
                                    <Button size="small" onClick={() => setPaused((value) => !value)}>
                                        {paused ? 'Resume' : 'Pause'}
                                    </Button>
                                )}
                                {refreshable && (
                                    <Button
                                        size="small"
                                        disabled={paused}
                                        onClick={() => {
                                            if (!logs.error || logs.canRetry) logs.refresh();
                                            if (!jobError || jobError.retryable) void job.refetch();
                                        }}
                                    >
                                        Refresh
                                    </Button>
                                )}
                                {!!logs.events.length && (
                                    <>
                                        <Button size="small" onClick={copy}>
                                            Copy loaded logs
                                        </Button>
                                        <Button size="small" onClick={download}>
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
                                    {paused
                                        ? 'Paused'
                                        : logs.phase === 'waiting'
                                          ? 'Waiting for the job’s log stream…'
                                          : logs.phase === 'loading'
                                            ? 'Loading logs…'
                                            : logs.phase === 'live'
                                              ? 'Live · updates every 5 seconds'
                                              : logs.phase === 'error'
                                                ? 'Log updates stopped'
                                                : logs.events.length
                                                  ? 'Loaded available logs'
                                                  : 'No CloudWatch log output is available for this run.'}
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
