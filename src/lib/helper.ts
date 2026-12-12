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
