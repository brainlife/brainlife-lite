import { isAxiosError } from 'axios';

/** Saves text or bytes as a file in the browser (a CSV, JSON, log or spreadsheet built on the page). */
export function downloadFile(filename: string, content: BlobPart, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // some browsers start the download after click() returns
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function retryUnlessRefused(count: number, error: unknown): boolean {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    return status !== 401 && status !== 403 && count < 3;
}

export function getCopyErrorMessage(error: unknown): string {
    const response = isAxiosError<{ message?: string; errors?: string[] }>(error) ? error.response?.data : undefined;
    return response?.message || response?.errors?.join(', ') || 'There was an error adding data';
}

export const MS_PER_HOUR = 3_600_000;

/** "just now", "5 h ago", "3 days ago" */
export function timeAgo(date: string, now = Date.now()): string {
    const hours = Math.round((now - new Date(date).valueOf()) / MS_PER_HOUR);
    if (hours < 1) return 'just now';
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function percentChange(current: number, previous: number): number | null {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 100);
}

export function paginateItems<T>(items: T[], pageIndex: number, pageSize: number): T[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}
