import { queryOptions } from '@tanstack/react-query';
import axiosInstance from '@/app/axios.config';
import { CanceledError, isAxiosError } from 'axios';
import { ITaskFilePreview } from './TaskFilePreview.model';

export const TASK_FILE_PREVIEW_MAX_BYTES = 1024 * 1024;

export class TaskFilePreviewTooLargeError extends Error {
    constructor() {
        super('This file is too large to preview here (1 MiB limit). Download it to view the complete file.');
        this.name = 'TaskFilePreviewTooLargeError';
    }
}

export interface ITaskFile {
    attrs: {
        atime?: number;
        gid?: number;
        group?: unknown;
        mode?: number;
        mode_string?: string;
        mtime?: number;
        owner?: string | null;
        size?: number;
        uid?: number;
    };
    directory?: boolean;
    filename?: string;
    link?: boolean;
    _raw?: string;
    port?: number; // container.json
    token?: string; // container.json
}

export const taskFileQueries = {
    all: () => ['taskfiles'],
    lists: () => [...taskFileQueries.all(), 'lists'],
    list: (taskId: string | undefined, path: string | undefined) => {
        return queryOptions({
            queryKey: [...taskFileQueries.lists(), taskId, path],
            queryFn: async () => {
                const res = await axiosInstance.get<{ files: ITaskFile[] }>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/ls/${taskId}?p=${path}`
                );

                if (isAxiosError<{ message?: string }>(res)) {
                    if (res.response?.data?.message) {
                        throw new Error(res.response.data.message);
                    } else {
                        throw new Error(res.message);
                    }
                } else {
                    return (res?.data?.files ?? [])?.sort((a, b) => {
                        if (a.attrs?.mtime === b.attrs?.mtime) {
                            return (a.filename || '').localeCompare(b.filename || '');
                        }
                        return (a.attrs.mtime || 0) - (b.attrs?.mtime || 0);
                    });
                }
            },
            enabled: !!taskId,
        });
    },
    preview: (taskId: string | undefined, path: string, size?: number) =>
        queryOptions({
            queryKey: [...taskFileQueries.all(), 'preview', taskId, path, size],
            queryFn: async ({ signal }): Promise<ITaskFilePreview> => {
                if (!taskId || !path) throw new Error('Choose a task file to preview.');
                if (size !== undefined && size > TASK_FILE_PREVIEW_MAX_BYTES) throw new TaskFilePreviewTooLargeError();
                const controller = new AbortController();
                const abort = () => controller.abort();
                if (signal.aborted) throw new CanceledError('Preview closed');
                signal.addEventListener('abort', abort, { once: true });
                let tooLarge = false;
                try {
                    const response = await axiosInstance.get<ArrayBuffer>(
                        `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${encodeURIComponent(taskId)}/${path.split('/').map(encodeURIComponent).join('/')}?`,
                        {
                            responseType: 'arraybuffer',
                            signal: controller.signal,
                            maxContentLength: TASK_FILE_PREVIEW_MAX_BYTES,
                            onDownloadProgress: ({ loaded, total }) => {
                                if (
                                    loaded > TASK_FILE_PREVIEW_MAX_BYTES ||
                                    (total !== undefined && total > TASK_FILE_PREVIEW_MAX_BYTES)
                                ) {
                                    tooLarge = true;
                                    controller.abort();
                                }
                            },
                        }
                    );
                    if (tooLarge) throw new TaskFilePreviewTooLargeError();
                    if (controller.signal.aborted) throw new CanceledError('Preview closed');
                    const bytes = new Uint8Array(response.data);
                    if (bytes.byteLength > TASK_FILE_PREVIEW_MAX_BYTES) throw new TaskFilePreviewTooLargeError();
                    let controlBytes = 0;
                    for (const byte of bytes) if (byte < 9 || (byte > 13 && byte < 32)) controlBytes += 1;
                    let binary = bytes.includes(0) || (bytes.length > 0 && controlBytes / bytes.length > 0.05);
                    let text = '';
                    if (!binary) {
                        try {
                            text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
                        } catch {
                            binary = true;
                        }
                    }
                    return {
                        path,
                        text,
                        size: bytes.byteLength,
                        byteLength: bytes.byteLength,
                        contentType:
                            typeof response.headers?.['content-type'] === 'string'
                                ? response.headers['content-type']
                                : undefined,
                        binary,
                        truncated: false,
                        offset: 0,
                    };
                } catch (error) {
                    if (tooLarge) throw new TaskFilePreviewTooLargeError();
                    throw error;
                } finally {
                    signal.removeEventListener('abort', abort);
                }
            },
            enabled: !!taskId && !!path,
            retry: false,
        }),
    downloads: () => [...taskFileQueries.all(), 'downloads'],
    download: (taskId: string | undefined, fileName: string | undefined) =>
        queryOptions({
            queryKey: [...taskFileQueries.downloads(), taskId, fileName],
            queryFn: async () => {
                const res = await axiosInstance.get<ITaskFile>(
                    `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/${fileName}?`
                );
                return res.data;
            },
            enabled: !!taskId && !!fileName,
        }),
};
