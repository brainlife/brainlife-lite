import { describe, expect, it } from 'vitest';
import { retryUnlessRefused } from './queryRetry';

describe('retryUnlessRefused', () => {
    it('does not retry a 401 or 403 and retries other errors up to three times', () => {
        expect(retryUnlessRefused(0, { response: { status: 401 } })).toBe(false);
        expect(retryUnlessRefused(0, { response: { status: 403 } })).toBe(false);
        expect(retryUnlessRefused(2, { response: { status: 500 } })).toBe(true);
        expect(retryUnlessRefused(3, { response: { status: 500 } })).toBe(false);
        expect(retryUnlessRefused(0, null)).toBe(true);
    });
});
