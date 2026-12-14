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
    return status !== 401 && status !== 403 && !isStaleSignInError(error, true) && count < 3;
}

export function getCopyErrorMessage(error: unknown): string {
    const response = isAxiosError<{ message?: string; errors?: string[] }>(error) ? error.response?.data : undefined;
    return response?.message || response?.errors?.join(', ') || 'There was an error adding data';
}

/**
 * A 401 whose message names an UnauthorizedError ("invalid signature", "No authorization token") means the sign-in is
 * stale; a plain 401 means the user is signed in but not allowed. With anyStatus the message alone decides.
 */
export function isStaleSignInError(error: unknown, anyStatus = false): boolean {
    if (!isAxiosError<{ message?: string } | string>(error) || !error.response) return false;
    // the warehouse answers 401; auth answers a bad token with 500, so auth callers pass anyStatus
    if (!anyStatus && error.response.status !== 401) return false;
    const data = error.response.data;
    const message = typeof data === 'string' ? data : data?.message;
    return typeof message === 'string' && message.includes('UnauthorizedError');
}
