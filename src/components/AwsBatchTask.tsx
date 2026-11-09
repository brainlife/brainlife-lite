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
import axiosInstance from '@/axios.config';
import { ITask } from '@/models/Instance.model';
import { apiError, isTaskActive, MAX_LOG_EVENTS, useAwsBatchLogs } from '@/hooks/useAwsBatchLogs';

interface BatchJob {
    status: string;
    statusReason?: string;
    exitCode?: number;
    exitReason?: string;
    vcpus?: number;
    memory?: number;
    createdAt?: number;
    startedAt?: number;
    stoppedAt?: number;
}

export default function AwsBatchTask({ task }: { task: ITask }) {
    if (!task.aws_job_id) return null;
    return <AwsBatchRun key={`${task._id}:${task.aws_job_id}`} task={task} />;
}

function AwsBatchRun({ task }: { task: ITask }) {
    const [expanded, setExpanded] = useState(true);
    const [paused, setPaused] = useState(false);
    const [follow, setFollow] = useState(true);
    const [feedback, setFeedback] = useState('');
    const viewport = useRef<HTMLDivElement>(null);
    const logs = useAwsBatchLogs(task._id, task.status, expanded && !paused, task.aws_job_id);
    const job = useQuery({
        queryKey: ['awsBatchJob', task.resource_id, task.aws_job_id, task.status],
        queryFn: async ({ signal }) =>
            (
                await axiosInstance.get<BatchJob>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}resource/${task.resource_id}/batch/job/${task.aws_job_id}`,
                    { signal }
                )
            ).data,
        enabled: expanded && !paused && !!task.resource_id,
        retry: false,
        refetchInterval: (query) =>
            isTaskActive(task.status) &&
            !query.state.error &&
            !['SUCCEEDED', 'FAILED'].includes(query.state.data?.status || '')
                ? 10000
                : false,
    });
    useEffect(() => {
        if (follow && viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
    }, [logs.events, follow]);
    const text = () =>
        logs.events.map((event) => `[${new Date(event.timestamp).toISOString()}] ${event.message}`).join('\n');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text());
            setFeedback('Loaded logs copied.');
        } catch {
            setFeedback('Copy failed. Use Download loaded logs instead.');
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
    const details = job.data;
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
                    {job.error && (
                        <Alert severity={apiError(job.error).status === 404 ? 'info' : 'warning'}>
                            {apiError(job.error).status === 404
                                ? 'Live AWS job details are unavailable. CloudWatch logs may still be available.'
                                : `Job details: ${apiError(job.error).message}`}
                            <Typography variant="body2">Brainlife task status: {task.status || 'unknown'}</Typography>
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
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
                        <Button size="small" onClick={() => setPaused((value) => !value)}>
                            {paused ? 'Resume' : 'Pause'}
                        </Button>
                        <Button
                            size="small"
                            disabled={paused}
                            onClick={() => {
                                logs.refresh();
                                void job.refetch();
                            }}
                        >
                            Refresh
                        </Button>
                        <Button size="small" disabled={!logs.events.length} onClick={copy}>
                            Copy loaded logs
                        </Button>
                        <Button size="small" disabled={!logs.events.length} onClick={download}>
                            Download loaded logs
                        </Button>
                        <FormControlLabel
                            label="Follow logs"
                            control={<Switch size="small" checked={follow} onChange={(_, value) => setFollow(value)} />}
                        />
                    </Stack>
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
                                    : 'Loaded available logs'}
                    </Typography>
                    {logs.phase === 'loading' && !paused && <LinearProgress />}
                    {logs.error && (
                        <Alert
                            severity={logs.phase === 'error' ? 'error' : 'info'}
                            action={
                                <Button color="inherit" disabled={paused} onClick={logs.refresh}>
                                    Retry
                                </Button>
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
                            Showing the latest {MAX_LOG_EVENTS.toLocaleString()} loaded events. Copy and download
                            include only these events.
                        </Alert>
                    )}
                    {logs.stream && (
                        <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                            Stream: {logs.stream}
                        </Typography>
                    )}
                    <Box
                        ref={viewport}
                        role="region"
                        aria-label="CloudWatch log output"
                        tabIndex={0}
                        onScroll={() => {
                            const el = viewport.current;
                            if (el) setFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 30);
                        }}
                        sx={{
                            bgcolor: '#111827',
                            color: '#e5e7eb',
                            p: 1.5,
                            maxHeight: 420,
                            overflow: 'auto',
                            fontFamily: 'monospace',
                            fontSize: 12,
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                        }}
                    >
                        {!logs.events.length
                            ? 'No log events loaded yet.'
                            : logs.events.map((event, index) => (
                                  <Box key={index}>
                                      <Box component="span" sx={{ color: '#93c5fd' }}>
                                          [{new Date(event.timestamp).toLocaleTimeString()}]{' '}
                                      </Box>
                                      <Box
                                          component="span"
                                          sx={{
                                              color: /error|fatal/i.test(event.message)
                                                  ? '#fca5a5'
                                                  : /warn/i.test(event.message)
                                                    ? '#fde68a'
                                                    : 'inherit',
                                          }}
                                      >
                                          {event.message}
                                      </Box>
                                  </Box>
                              ))}
                    </Box>
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}
