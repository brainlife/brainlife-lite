import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useDownloadTaskFiles from './useDownloadTaskFiles';

describe('useDownloadTaskFiles', () => {
    let fakeDocument: { location: string };

    function renderDownloadCallback(jwt: string | undefined) {
        const { result } = renderHook(() => useDownloadTaskFiles(jwt));
        vi.stubGlobal('document', fakeDocument);
        return result.current;
    }

    beforeEach(() => {
        fakeDocument = { location: '' };
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://api.test');
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it('returns false and does not navigate without a task id', () => {
        const download = renderDownloadCallback('token');
        expect(download(undefined, { subdir: 'out' })).toBe(false);
        expect(fakeDocument.location).toBe('');
    });

    it('returns false and does not navigate without a jwt', () => {
        const download = renderDownloadCallback(undefined);
        expect(download('task1', { subdir: 'out' })).toBe(false);
        expect(fakeDocument.location).toBe('');
    });

    it('navigates to the download url and returns true', () => {
        const download = renderDownloadCallback('token');
        expect(download('task1', { subdir: 'out' })).toBe(true);
        expect(fakeDocument.location).toBe('https://api.test/task/download/task1/out/?at=token');
    });
});
