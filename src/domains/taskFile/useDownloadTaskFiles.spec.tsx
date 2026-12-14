import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useDownloadTaskFiles from './useDownloadTaskFiles';

const mockAuth = vi.hoisted(() => ({ jwt: 'token' as string | undefined }));

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: mockAuth }),
}));

describe('useDownloadTaskFiles', () => {
    let fakeDocument: { location: string };

    function renderDownloadCallback() {
        const { result } = renderHook(() => useDownloadTaskFiles());
        vi.stubGlobal('document', fakeDocument);
        return result.current;
    }

    beforeEach(() => {
        mockAuth.jwt = 'token';
        fakeDocument = { location: '' };
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://api.test');
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it('returns false and does not navigate without a task id', () => {
        const download = renderDownloadCallback();
        expect(download(undefined, { subdir: 'out' })).toBe(false);
        expect(fakeDocument.location).toBe('');
    });

    it('returns false and does not navigate without a jwt', () => {
        mockAuth.jwt = undefined;
        const download = renderDownloadCallback();
        expect(download('task1', { subdir: 'out' })).toBe(false);
        expect(fakeDocument.location).toBe('');
    });

    it('navigates to the download url and returns true', () => {
        const download = renderDownloadCallback();
        expect(download('task1', { subdir: 'out' })).toBe(true);
        expect(fakeDocument.location).toBe('https://api.test/task/download/task1/out/?at=token');
    });
});
