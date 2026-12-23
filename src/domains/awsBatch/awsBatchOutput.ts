import axiosInstance from '@/app/axios.config';
import type { ITaskFile } from '@/domains/taskFile/taskFileQueries';
import { readRemoteText } from '@/lib/remoteFile';
const api = (taskId: string, endpoint: string) => `${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}/${endpoint}`;
export async function signedTaskFile(taskId: string, path: string, signal?: AbortSignal) {
    const { data } = await axiosInstance.get<{ url: string }>(api(taskId, 's3download'), {
        params: { p: path },
        signal,
        timeout: 20000,
    });
    if (!data.url || !/^https:\/\//.test(data.url)) throw new Error('No secure download URL was returned.');
    return data.url;
}

export async function listTaskS3Files(taskId: string, path: string, signal: AbortSignal) {
    const { data } = await axiosInstance.get<{ files: ITaskFile[] }>(api(taskId, 's3ls'), {
        params: { p: path },
        signal,
        timeout: 20000,
    });
    return data.files || [];
}

export async function downloadTaskHtml(url: string, signal: AbortSignal) {
    const { ok, status, text } = await readRemoteText(url, { signal });
    if (!ok) throw new Error(`Report download failed (HTTP ${status}).`);
    return text;
}

// Resolve static report links against the task folder, never the frontend origin.
export async function prepareTaskHtml(html: string, taskId: string, entry: string, signal: AbortSignal) {
    const document = new DOMParser().parseFromString(html, 'text/html');
    document.querySelectorAll('base').forEach((element) => element.remove());
    const base = new URL(entry, 'https://task.invalid/');
    const signed = new Map<string, Promise<string>>();
    for (const element of document.querySelectorAll('[src], [href], [poster]')) {
        for (const attribute of ['src', 'href', 'poster']) {
            const value = element.getAttribute(attribute);
            if (!value || value.startsWith('#') || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) continue;
            const url = new URL(value, base);
            const path = decodeURIComponent(url.pathname.slice(1));
            if (!signed.has(path)) signed.set(path, signedTaskFile(taskId, path, signal));
            element.setAttribute(attribute, (await signed.get(path))! + url.hash);
        }
    }
    return '<!doctype html>' + document.documentElement.outerHTML;
}
