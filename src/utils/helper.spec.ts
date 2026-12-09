import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadFile, retryUnlessRefused } from './helper';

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
