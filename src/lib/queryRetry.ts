import { isAxiosError } from 'axios';

export function retryUnlessRefused(count: number, error: unknown): boolean {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    return status !== 401 && status !== 403 && !isStaleSignInError(error, true) && count < 3;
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
