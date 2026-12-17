import type { AwsLogEvent } from './useAwsBatchLogs';

export function getJobStatusColor(status: string) {
    if (status === 'FAILED') return 'error';
    if (status === 'SUCCEEDED') return 'success';
    return 'default';
}

export function getLogStatusText(paused: boolean, phase: string, hasEvents: boolean) {
    if (paused) return 'Paused';
    if (phase === 'waiting') return 'Waiting for the job’s log stream…';
    if (phase === 'loading') return 'Loading logs…';
    if (phase === 'live') return 'Live · updates every 5 seconds';
    if (phase === 'error') return 'Log updates stopped';
    return hasEvents ? 'Loaded available logs' : 'No CloudWatch log output is available for this run.';
}

export function formatLogEvents(events: AwsLogEvent[]) {
    return events.map((event) => `[${new Date(event.timestamp).toISOString()}] ${event.message}`).join('\n');
}

export function getCopyFeedback(isExcerpt: boolean, copied: boolean) {
    if (copied) return isExcerpt ? 'Log excerpt copied.' : 'Loaded logs copied.';
    return isExcerpt ? 'Copy failed. Use Download log instead.' : 'Copy failed. Use Download loaded logs instead.';
}
