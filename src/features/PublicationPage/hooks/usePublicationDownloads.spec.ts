import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadCollection, getDirectoryPicker } from '@/domains/publication/publicationDownloads';
import { signedPublicationDownloadUrl } from '@/domains/publication/publicationStorage';
import { usePublicationDownloads } from './usePublicationDownloads';

vi.mock('@/domains/publication/publicationDownloads', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/domains/publication/publicationDownloads')>()),
    downloadCollection: vi.fn(),
    getDirectoryPicker: vi.fn(),
}));
vi.mock('@/domains/publication/publicationStorage', () => ({ signedPublicationDownloadUrl: vi.fn() }));

const loadLevel = vi.fn();
const entry = { key: 'project/data/', isFolder: true };
const file = { name: 'a.txt', key: 'project/a.txt', isFile: true, isFolder: false };
const publicationOptions = { publicationId: 'pub', groupId: 'g', groupIndex: 2, loadLevel };

describe('usePublicationDownloads', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(getDirectoryPicker).mockReturnValue(undefined);
        vi.mocked(downloadCollection).mockResolvedValue(undefined);
        vi.spyOn(window, 'open').mockImplementation(() => null);
    });
    afterEach(() => vi.restoreAllMocks());

    describe('copyPath', () => {
        it('copies the s3 path and says it worked', async () => {
            const writeText = vi.fn().mockResolvedValue(undefined);
            vi.stubGlobal('navigator', { clipboard: { writeText } });
            const { result } = renderHook(() =>
                usePublicationDownloads({ bucketName: 'bkt', rootPrefix: 'root', loadLevel })
            );
            await expect(result.current.copyPath(file)).resolves.toBe(true);
            expect(writeText).toHaveBeenCalledWith('s3://bkt/root/project/a.txt');
            vi.unstubAllGlobals();
        });

        it('says it failed when the clipboard refuses', async () => {
            vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
            const { result } = renderHook(() => usePublicationDownloads({ loadLevel }));
            await expect(result.current.copyPath(file)).resolves.toBe(false);
            vi.unstubAllGlobals();
        });
    });

    describe('downloadItem', () => {
        it('opens the direct bucket url without a new opener', async () => {
            const { result } = renderHook(() =>
                usePublicationDownloads({ bucketName: 'bkt', rootPrefix: 'root', loadLevel })
            );
            await act(() => result.current.downloadItem(file));
            expect(window.open).toHaveBeenCalledWith(
                'https://bkt.s3.amazonaws.com/root/project/a.txt',
                '_blank',
                'noopener,noreferrer'
            );
        });

        it('prefers the url the entry carries', async () => {
            const { result } = renderHook(() => usePublicationDownloads({ bucketName: 'bkt', loadLevel }));
            await act(() => result.current.downloadItem({ ...file, url: 'https://x/f' }));
            expect(window.open).toHaveBeenCalledWith('https://x/f', '_blank', 'noopener,noreferrer');
        });

        it('does nothing without a publication or direct url', async () => {
            const { result } = renderHook(() => usePublicationDownloads({ loadLevel }));
            await act(() => result.current.downloadItem(file));
            expect(window.open).not.toHaveBeenCalled();
            expect(result.current.downloadError).toBeNull();
        });

        it('signs the url for a publication and clears the busy key afterwards', async () => {
            vi.mocked(signedPublicationDownloadUrl).mockResolvedValue('https://signed/f');
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            await act(() => result.current.downloadItem(file));
            expect(signedPublicationDownloadUrl).toHaveBeenCalledWith(
                'pub',
                { groupId: 'g', groupIndex: 2 },
                file.key,
                undefined
            );
            expect(window.open).toHaveBeenCalledWith('https://signed/f', '_blank', 'noopener');
            expect(result.current.downloadingKeys.size).toBe(0);
        });

        it('shows the server message when signing fails, or a generic one', async () => {
            vi.mocked(signedPublicationDownloadUrl).mockRejectedValueOnce({
                response: { data: { message: 'Forbidden' } },
            });
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            await act(() => result.current.downloadItem(file));
            expect(result.current.downloadError).toBe('Forbidden');
            vi.mocked(signedPublicationDownloadUrl).mockRejectedValueOnce(new Error('x'));
            await act(() => result.current.downloadItem(file));
            expect(result.current.downloadError).toBe('This file could not be downloaded. Please try again.');
        });
    });

    describe('downloadEntries', () => {
        it('downloads a ZIP at once when the browser has no folder picker', async () => {
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'project/data/'));
            await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
            expect(downloadCollection).toHaveBeenCalledWith(
                expect.objectContaining({ entries: [entry], name: 'data', directory: undefined, loadLevel })
            );
            await waitFor(() => expect(result.current.collectionKey).toBeNull());
            expect(result.current.pendingDownload).toBeNull();
        });

        it('asks first when a folder picker exists, and can dismiss', () => {
            vi.mocked(getDirectoryPicker).mockReturnValue(vi.fn());
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            expect(result.current.pendingDownload).toEqual({ entries: [entry], name: 'data', key: 'k' });
            expect(downloadCollection).not.toHaveBeenCalled();
            act(() => result.current.dismissPendingDownload());
            expect(result.current.pendingDownload).toBeNull();
        });

        it('saves into the chosen folder when the pending download starts as a folder', async () => {
            const directory = {} as FileSystemDirectoryHandle;
            const picker = vi.fn().mockResolvedValue(directory);
            vi.mocked(getDirectoryPicker).mockReturnValue(picker);
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            act(() => result.current.startPendingDownload('folder'));
            await waitFor(() =>
                expect(downloadCollection).toHaveBeenCalledWith(expect.objectContaining({ directory }))
            );
            expect(picker).toHaveBeenCalledWith({
                mode: 'readwrite',
                id: 'publication-downloads',
                startIn: 'downloads',
            });
            expect(result.current.pendingDownload).toBeNull();
        });

        it('explains a rejected folder choice and keeps the pending download', async () => {
            vi.mocked(getDirectoryPicker).mockReturnValue(
                vi.fn().mockRejectedValue(new DOMException('x', 'AbortError'))
            );
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            act(() => result.current.startPendingDownload('folder'));
            await waitFor(() => expect(result.current.pickerError).toMatch(/No folder was selected/));
            expect(result.current.pendingDownload).not.toBeNull();
            expect(result.current.collectionStatus).toBe('');
        });

        it('shows the failure when the download fails', async () => {
            vi.mocked(downloadCollection).mockRejectedValue(new Error('too big'));
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.downloadError).toBe('too big'));
            expect(result.current.collectionStatus).toBe('');
        });

        it('says files already saved remain when a folder download fails part way', async () => {
            vi.mocked(getDirectoryPicker).mockReturnValue(vi.fn().mockResolvedValue({}));
            vi.mocked(downloadCollection).mockRejectedValue(new Error('network'));
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            act(() => result.current.startPendingDownload('folder'));
            await waitFor(() =>
                expect(result.current.collectionStatus).toBe(
                    'Download incomplete. Files already saved remain in the destination folder.'
                )
            );
        });

        it('cancels a running download', async () => {
            vi.mocked(downloadCollection).mockImplementation(
                ({ signal }) =>
                    new Promise((_resolve, reject) =>
                        signal.addEventListener('abort', () => reject(new DOMException('x', 'AbortError')))
                    )
            );
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionKey).toBe('k'));
            act(() => result.current.cancelDownload());
            await waitFor(() => expect(result.current.collectionStatus).toBe('Download cancelled.'));
            expect(result.current.downloadError).toBeNull();
        });

        it('aborts a running download when unmounted', async () => {
            let aborted = false;
            vi.mocked(downloadCollection).mockImplementation(
                ({ signal }) => new Promise(() => signal.addEventListener('abort', () => (aborted = true)))
            );
            const { result, unmount } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionKey).toBe('k'));
            unmount();
            expect(aborted).toBe(true);
        });

        it('ignores a second download while one runs', async () => {
            vi.mocked(downloadCollection).mockImplementation(() => new Promise(() => undefined));
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionKey).toBe('k'));
            act(() => result.current.downloadEntries([entry], 'other', 'k2'));
            expect(downloadCollection).toHaveBeenCalledTimes(1);
        });
    });
});
