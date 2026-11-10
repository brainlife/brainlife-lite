import { useEffect, useRef, useState } from 'react';
import axiosInstance from '@/axios.config';
import { ETaskStatus } from '@/models/Instance.model';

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
export const isTaskActive = (status?: ETaskStatus) =>
    !status ||
    ![
        ETaskStatus.FINISHED,
        ETaskStatus.FAILED,
        ETaskStatus.STOPPED,
        ETaskStatus.REMOVED,
        ETaskStatus.REMOVE_REQUESTED,
    ].includes(status);

export function apiError(error: unknown): { status?: number; message: string } {
    const err = error as {
        response?: { status?: number; data?: { message?: string; error?: string } };
        message?: string;
    };
    return {
        status: err.response?.status,
        message: err.response?.data?.message || err.response?.data?.error || err.message || 'Request failed',
    };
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
                token.current = data.nextToken || requestedToken;
                setStream(data.logStreamName || '');
                setError('');
                setPhase(advanced ? 'loading' : active ? 'live' : 'complete');
                if (advanced || active) timer = setTimeout(poll, advanced ? 100 : 5000);
            } catch (err) {
                if (cancelled) return;
                const failure = apiError(err);
                // Other 404s (missing task/resource) must remain visible errors.
                if (
                    failure.status === 404 &&
                    /log stream.*(?:not yet available|does not exist)/i.test(failure.message)
                ) {
                    setPhase(active ? 'waiting' : 'complete');
                    setError(active ? '' : 'No CloudWatch log stream is available for this job.');
                    if (active) timer = setTimeout(poll, 5000);
                } else {
                    if (failure.status === 409) {
                        setRunChanged(true);
                        setEvents([]);
                        setStream('');
                        token.current = undefined;
                        count.current = 0;
                        setTruncated(false);
                    }
                    setPhase('error');
                    setError(failure.message);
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
    return { events, phase, error, stream, truncated, runChanged, refresh: () => setRevision((value) => value + 1) };
}
