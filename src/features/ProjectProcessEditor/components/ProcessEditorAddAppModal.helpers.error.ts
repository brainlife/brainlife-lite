import { isAxiosError } from 'axios';

/** The `message` the API sent with a failed request (e.g. a 409 "Already processed: ..."), or the fallback text. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
    if (!isAxiosError<{ message?: unknown }>(error)) return fallback;
    const message = error.response?.data?.message;
    return typeof message === 'string' && message ? message : fallback;
}
