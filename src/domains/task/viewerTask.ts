import api from '@/app/axios.config';
import { ITask } from '@/domains/instance/Instance.model';
import type { ITaskFile } from '@/domains/taskFile/taskFileQueries';
import { isAxiosError } from 'axios';

const amaretti = () => import.meta.env.VITE_AMARETTI_API_URL;
export const terminalTaskStatuses = new Set([
    'failed',
    'stopped',
    'removed',
    'stop_requested',
    'remove_requested',
    'finished',
]);

type ViewerRequestConfig = { signal: AbortSignal };
const configArgsIfGiven = (config?: ViewerRequestConfig) => (config ? [config] : []);

export async function createViewerInstance(
    body: { name: string; group_id?: number; config: Record<string, unknown> },
    config?: ViewerRequestConfig
) {
    return (await api.post<{ _id: string }>(`${amaretti()}instance`, body, ...configArgsIfGiven(config))).data;
}

export async function submitViewerTask(body: Record<string, unknown>, config?: ViewerRequestConfig) {
    return (await api.post<{ task: ITask }>(`${amaretti()}task`, body, ...configArgsIfGiven(config))).data;
}

export async function fetchViewerTask(taskId: string, config: ViewerRequestConfig) {
    return (await api.get<ITask>(`${amaretti()}task/${taskId}`, config)).data;
}

export async function stageViewerDatasets(
    body: { instance_id: string; dataset_ids: string[] },
    config: ViewerRequestConfig
) {
    return (await api.post<{ task: ITask }>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/stage`, body, config))
        .data;
}

export type ViewerManifestRequest = {
    viewer: string;
    projectId: string;
    showTensorOnStart: boolean;
    layers: { datasetId: string; path: string; role: string }[];
};

export type ViewerManifest = {
    groupId: number | null;
    totalBytes: number;
    warnings?: string[];
    session: { id: string; token: string; expiresAt: number };
};

/** Checks access to the exact files a combined viewer will open; the server's refusal message becomes the error. */
export async function authorizeViewerManifest(body: ViewerManifestRequest, config: ViewerRequestConfig) {
    const { data } = await api
        .post<ViewerManifest>(`${import.meta.env.VITE_WAREHOUSE_API_URL}dataset/mrview/manifest`, body, config)
        .catch((reason: unknown) => {
            if (isAxiosError<{ message?: unknown }>(reason) && typeof reason.response?.data?.message === 'string') {
                throw new Error(reason.response.data.message);
            }
            throw reason;
        });
    return data;
}

export async function listViewerTaskFiles(taskId: string, path: string) {
    const response = await api.get<{ files?: ITaskFile[] }>(`${amaretti()}task/ls/${taskId}`, {
        params: { p: path },
        timeout: 20000,
    });
    return response.data.files || [];
}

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

function isViewerFilePending(error: unknown): boolean {
    if (!isAxiosError(error)) return false;
    const status = error.response?.status;
    if ([404, 409, 503].includes(status || 0)) return true;
    if (status !== 500) return false;
    // Amaretti forwards SFTP stat errors through its generic HTTP 500 handler.
    // Only retry the known missing-connection-file case, not every server error.
    const data: unknown = error.response?.data;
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
