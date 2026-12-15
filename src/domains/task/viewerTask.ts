import api from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import { isAxiosError } from 'axios';

export const amaretti = () => import.meta.env.VITE_AMARETTI_API_URL;
export const terminalTaskStatuses = new Set([
    'failed',
    'stopped',
    'removed',
    'stop_requested',
    'remove_requested',
    'finished',
]);

export function pause(signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
        signal.throwIfAborted();
        const abort = () => {
            clearTimeout(timer);
            reject(new DOMException('Cancelled', 'AbortError'));
        };
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', abort);
            resolve();
        }, 3000);
        signal.addEventListener('abort', abort, { once: true });
    });
}

export async function stopReviewTask(taskId: string) {
    const { data: task } = await api.get<ITask>(`${amaretti()}task/${encodeURIComponent(taskId)}`);
    if (terminalTaskStatuses.has(task.status || '')) return;
    await api.put(`${amaretti()}task/stop/${encodeURIComponent(taskId)}`);
}

export function isViewerFilePending(error: unknown): boolean {
    if (!isAxiosError(error)) return false;
    const status = error.response?.status;
    if ([404, 409, 503].includes(status || 0)) return true;
    if (status !== 500) return false;
    // Amaretti forwards SFTP stat errors through its generic HTTP 500 handler.
    // Only retry the known missing-connection-file case, not every server error.
    const data = error.response?.data;
    const message = typeof data === 'string' ? data : JSON.stringify(data || '');
    return /url\.txt/i.test(message) && /no such file|ENOENT/i.test(message);
}

export async function waitForViewer(taskId: string, signal: AbortSignal, onProgress: (message: string) => void) {
    const deadline = Date.now() + 15 * 60 * 1000;
    while (Date.now() < deadline) {
        signal.throwIfAborted();
        const { data: task } = await api.get<ITask>(`${amaretti()}task/${encodeURIComponent(taskId)}`, { signal });
        if (terminalTaskStatuses.has(task.status || '')) throw new Error(task.status_msg || `Viewer ${task.status}.`);
        onProgress(task.status === 'running' ? 'Waiting for the viewer desktop…' : 'Waiting for a viewer worker…');
        if (task.status === 'running') {
            try {
                const { data } = await api.get<string>(
                    `${amaretti()}task/download/${encodeURIComponent(taskId)}/url.txt`,
                    { signal, responseType: 'text' }
                );
                const url = new URL(data.trim());
                if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
                    throw new Error('The viewer returned an invalid address.');
                }
                return url.toString();
            } catch (error) {
                if (!isViewerFilePending(error)) throw error;
                onProgress('The worker is starting the viewer; waiting for its connection file…');
            }
        }
        await pause(signal);
    }
    throw new Error('The viewer is taking longer than expected. Stop this session before retrying.');
}
