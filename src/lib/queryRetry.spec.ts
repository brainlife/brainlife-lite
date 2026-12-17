import { AxiosError } from 'axios';
import { describe, expect, it } from 'vitest';
import { isStaleSignInError, retryUnlessRefused } from './queryRetry';

describe('retryUnlessRefused', () => {
    it('does not retry a 401 or 403 and retries other errors up to three times', () => {
        expect(retryUnlessRefused(0, { response: { status: 401 } })).toBe(false);
        expect(retryUnlessRefused(0, { response: { status: 403 } })).toBe(false);
        expect(retryUnlessRefused(2, { response: { status: 500 } })).toBe(true);
        expect(retryUnlessRefused(3, { response: { status: 500 } })).toBe(false);
        expect(retryUnlessRefused(0, null)).toBe(true);
    });

    it('does not retry a stale sign-in answered with 500', () => {
        const stale = new AxiosError('x', undefined, undefined, undefined, {
            status: 500,
            data: { message: 'UnauthorizedError: invalid signature' },
        } as never);
        expect(retryUnlessRefused(0, stale)).toBe(false);
    });
});

describe('isStaleSignInError', () => {
    const refused = (status: number, data: unknown) =>
        new AxiosError('x', undefined, undefined, undefined, { status, data } as never);

    it('is true for a 401 that names UnauthorizedError', () => {
        expect(isStaleSignInError(refused(401, { message: 'UnauthorizedError: invalid signature' }))).toBe(true);
        expect(isStaleSignInError(refused(401, 'UnauthorizedError: No authorization token was found'))).toBe(true);
    });

    it("with anyStatus reads auth's 500 UnauthorizedError as stale too", () => {
        expect(isStaleSignInError(refused(500, { message: 'UnauthorizedError: invalid signature' }), true)).toBe(true);
        expect(isStaleSignInError(refused(500, { message: 'UnauthorizedError: invalid signature' }))).toBe(false);
        expect(isStaleSignInError(refused(500, { message: 'boom' }), true)).toBe(false);
    });

    it('is false for a plain 401, other statuses and non-axios errors', () => {
        expect(isStaleSignInError(refused(401, { message: 'Forbidden' }))).toBe(false);
        expect(isStaleSignInError(refused(403, { message: 'UnauthorizedError' }))).toBe(false);
        expect(isStaleSignInError(new Error('UnauthorizedError'))).toBe(false);
        expect(isStaleSignInError(null)).toBe(false);
    });
});
