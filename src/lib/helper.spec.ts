import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadFile, getCopyErrorMessage, paginateItems, percentChange, retryUnlessRefused, timeAgo } from './helper';

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
});

describe('downloadFile', () => {
    it('saves the content under the file name and releases the object URL afterwards', () => {
        vi.useFakeTimers();
        const createObjectURL = vi.fn(() => 'blob:file');
        const revokeObjectURL = vi.fn();
        vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL });
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

        downloadFile('runs.csv', 'a,b\n', 'text/csv;charset=utf-8');

        const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
        expect(blob.type).toBe('text/csv;charset=utf-8');
        expect(blob.size).toBe(4);
        const link = click.mock.contexts[0] as HTMLAnchorElement;
        expect(link.download).toBe('runs.csv');
        expect(link.href).toBe('blob:file');
        expect(document.body.contains(link)).toBe(false);
        // revoked after the browser has started the download, not during the click
        expect(revokeObjectURL).not.toHaveBeenCalled();
        vi.runAllTimers();
        expect(revokeObjectURL).toHaveBeenCalledWith('blob:file');
        vi.unstubAllGlobals();
    });
});

describe('retryUnlessRefused', () => {
    it('does not retry a 401 or 403 and retries other errors up to three times', () => {
        expect(retryUnlessRefused(0, { response: { status: 401 } })).toBe(false);
        expect(retryUnlessRefused(0, { response: { status: 403 } })).toBe(false);
        expect(retryUnlessRefused(2, { response: { status: 500 } })).toBe(true);
        expect(retryUnlessRefused(3, { response: { status: 500 } })).toBe(false);
        expect(retryUnlessRefused(0, null)).toBe(true);
    });
});

function axiosFailure(data: unknown) {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError(
        'failed',
        'ERR_BAD_REQUEST',
        config,
        {},
        { status: 400, statusText: '', headers: {}, config, data }
    );
}

describe('getCopyErrorMessage', () => {
    it('uses the message from an axios error response', () => {
        expect(getCopyErrorMessage(axiosFailure({ message: 'Project is full', errors: ['x'] }))).toBe(
            'Project is full'
        );
    });

    it('joins the errors array when the response has no message', () => {
        expect(getCopyErrorMessage(axiosFailure({ errors: ['one', 'two'] }))).toBe('one, two');
    });

    it('falls back for an axios error with an empty response body', () => {
        expect(getCopyErrorMessage(axiosFailure({}))).toBe('There was an error adding data');
    });

    it('falls back for a non-axios error', () => {
        expect(getCopyErrorMessage(new Error('boom'))).toBe('There was an error adding data');
    });
});

describe('percentChange', () => {
    it('percentChange is null without a previous value', () => {
        expect(percentChange(10, 0)).toBeNull();
        expect(percentChange(10, 8)).toBe(25);
        expect(percentChange(6, 8)).toBe(-25);
    });
});

describe('timeAgo', () => {
    const now = new Date('2026-11-24T12:00:00Z').valueOf();
    it('says just now, hours, then days', () => {
        expect(timeAgo('2026-11-24T11:45:00Z', now)).toBe('just now');
        expect(timeAgo('2026-11-24T07:00:00Z', now)).toBe('5 h ago');
        expect(timeAgo('2026-11-23T12:00:00Z', now)).toBe('1 day ago');
        expect(timeAgo('2026-11-21T12:00:00Z', now)).toBe('3 days ago');
    });
});

describe('paginateItems', () => {
    it('returns the requested page', () => {
        expect(paginateItems(['a', 'b', 'c'], 1, 2)).toEqual(['c']);
    });
});
