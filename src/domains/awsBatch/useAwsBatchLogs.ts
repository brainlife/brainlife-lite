import { useEffect, useRef, useState } from 'react';
import axiosInstance from '@/app/axios.config';
import { ETaskStatus } from '@/domains/task/Task.model';

export interface AwsLogEvent {
    timestamp: number;
    message: string;
}
export interface AwsLogPage {
    events: AwsLogEvent[];
    nextToken?: string;
    logStreamName?: string;
}
export const MAX_LOG_EVENTS = 10000;
const MAX_EMPTY_LOG_PAGES = 3;
export const isTaskActive = (status?: ETaskStatus) =>
    !status ||
    ![
        ETaskStatus.FINISHED,
        ETaskStatus.FAILED,
        ETaskStatus.STOPPED,
        ETaskStatus.REMOVED,
        ETaskStatus.REMOVE_REQUESTED,
    ].includes(status);

export function apiError(error: unknown): { status?: number; code?: string; message: string } {
    const err = (error || {}) as {
        response?: { status?: number; data?: { code?: string; message?: string; error?: string } };
        message?: string;
    };
    return {
        status: err.response?.status,
        code: err.response?.data?.code,
        message: err.response?.data?.message || err.response?.data?.error || err.message || 'Request failed',
    };
}

function taskConflict(error: unknown) {
    const { status, code, message } = apiError(error);
    if (status !== 409) return undefined;
    if (code === 'TASK_RUN_CHANGED') return 'run';
    if (code === 'TASK_FILE_UNVERIFIED') return 'unverified-file';
    if (code === 'TASK_FILE_CHANGED') return 'changed-file';
    if (code) return 'run';
    if (message === 'This file is not verified for the current run') return 'unverified-file';
    if (
        message === 'This file has changed since the diagnostic upload; refresh the task' ||
        message === 'The file changed; refresh the task diagnostics'
    )
        return 'changed-file';
    // Older APIs report actual run changes without a code. Unknown conflicts
    // retain the conservative run guard; recognized file conflicts stay local.
    return 'run';
}

export function isTaskRunChangedError(error: unknown) {
    return taskConflict(error) === 'run';
}

export function awsBatchRequestError(error: unknown, subject = 'CloudWatch logs') {
    const { status } = apiError(error);
    const conflict = taskConflict(error);
    const retryable =
        status === undefined ||
        status === 408 ||
        status === 429 ||
        status >= 500 ||
        conflict === 'changed-file' ||
        conflict === 'unverified-file';
    let message = `We couldn’t load ${subject}. Try again in a moment.`;
    if (status === 401) message = `Sign in again to view ${subject}.`;
    else if (status === 403) message = `You do not have permission to view ${subject}.`;
    else if (status === 404) message = `We couldn’t find ${subject} for this run.`;
    else if (status === 400 || status === 422)
        message = `This run is missing the information needed to load ${subject}.`;
    else if (conflict === 'changed-file')
        message = 'The saved file changed and could not be verified. Refresh the file to try again.';
    else if (conflict === 'unverified-file')
        message = 'This file cannot be verified for this run. Refresh the files and try again.';
    else if (conflict === 'run') message = 'This task has a newer run. Refresh the task to view its current logs.';
    else if (status === 429) message = `Requests for ${subject} are temporarily limited. Try again in a moment.`;
    return { message, retryable };
}

// Mount this hook in a component keyed by task ID and AWS job ID so retries cannot mix runs.
export function useAwsBatchLogs(
    taskId: string | undefined,
    status: ETaskStatus | undefined,
    enabled: boolean,
    runId?: string
) {
    const [events, setEvents] = useState<AwsLogEvent[]>([]);
    const [phase, setPhase] = useState<'loading' | 'waiting' | 'live' | 'complete' | 'error'>('loading');
    const [error, setError] = useState('');
    const [canRetry, setCanRetry] = useState(false);
    const [runChanged, setRunChanged] = useState(false);
    const [stream, setStream] = useState('');
    const [truncated, setTruncated] = useState(false);
    const [revision, setRevision] = useState(0);
    const token = useRef<string>();
    const count = useRef(0);
    useEffect(() => {
        if (!enabled || !taskId || runChanged) return;
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;
        const controller = new AbortController();
        const active = isTaskActive(status);
        let emptyPages = 0;
        const poll = async () => {
            try {
                const requestedToken = token.current;
                const { data } = await axiosInstance.get<AwsLogPage>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}/awslogs`,
                    { params: { nextToken: requestedToken, runId }, signal: controller.signal }
                );
                if (cancelled) return;
                // An unchanged forward token marks the end, including empty pages.
                const advanced = !!data.nextToken && data.nextToken !== requestedToken;
                if (requestedToken === undefined || advanced) {
                    setEvents((previous) => {
                        const combined = [...previous, ...(data.events || [])];
                        return combined.slice(-MAX_LOG_EVENTS);
                    });
                    count.current += data.events?.length || 0;
                    if (count.current > MAX_LOG_EVENTS) setTruncated(true);
                }
                emptyPages = data.events?.length ? 0 : emptyPages + 1;
                // CloudWatch can advance its cursor forever without returning events.
                // Allow intermediate empty pages, but bound completed-job reads.
                const hasMore = advanced && emptyPages < MAX_EMPTY_LOG_PAGES;
                token.current = data.nextToken || requestedToken;
                setStream(data.logStreamName || '');
                setError('');
                setCanRetry(false);
                if (hasMore) setPhase('loading');
                else setPhase(active ? 'live' : 'complete');
                if (hasMore || active) timer = setTimeout(() => void poll(), hasMore ? 100 : 5000);
            } catch (err) {
                if (cancelled) return;
                const failure = apiError(err);
                const friendlyFailure = awsBatchRequestError(err);
                setCanRetry(friendlyFailure.retryable);
                // Other 404s (missing task/resource) must remain visible errors.
                if (
                    failure.status === 404 &&
                    /log stream.*(?:not yet available|does not exist)/i.test(failure.message)
                ) {
                    setPhase(active ? 'waiting' : 'complete');
                    setError(active ? '' : 'No CloudWatch log stream is available for this job.');
                    if (active) timer = setTimeout(() => void poll(), 5000);
                } else {
                    if (isTaskRunChangedError(err)) {
                        setRunChanged(true);
                        setEvents([]);
                        setStream('');
                        token.current = undefined;
                        count.current = 0;
                        setTruncated(false);
                    }
                    setPhase('error');
                    setError(friendlyFailure.message);
                }
            }
        };
        void poll();
        return () => {
            cancelled = true;
            controller.abort();
            clearTimeout(timer);
        };
    }, [taskId, status, enabled, revision, runId, runChanged]);
    return {
        events,
        phase,
        error,
        canRetry,
        stream,
        truncated,
        runChanged,
        refresh: () => setRevision((value) => value + 1),
    };
}
