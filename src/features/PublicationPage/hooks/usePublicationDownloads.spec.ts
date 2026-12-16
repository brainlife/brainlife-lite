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

        it('signs the url for a publication even when the entry has its own url and a bucket is set', async () => {
            vi.mocked(signedPublicationDownloadUrl).mockResolvedValue('https://signed/f');
            const { result } = renderHook(() => usePublicationDownloads({ ...publicationOptions, bucketName: 'bkt' }));
            await act(() => result.current.downloadItem({ ...file, url: 'https://x/f' }));
            expect(signedPublicationDownloadUrl).toHaveBeenCalledTimes(1);
            expect(window.open).toHaveBeenCalledWith('https://signed/f', '_blank', 'noopener');
        });

        it('does not add the root prefix twice to a key that already has it', async () => {
            const { result } = renderHook(() =>
                usePublicationDownloads({ bucketName: 'bkt', rootPrefix: 'root', loadLevel })
            );
            await act(() => result.current.downloadItem({ ...file, key: 'root/project/a.txt' }));
            expect(window.open).toHaveBeenCalledWith(
                'https://bkt.s3.amazonaws.com/root/project/a.txt',
                '_blank',
                'noopener,noreferrer'
            );
        });

        it('marks the file as downloading while its url loads', async () => {
            let resolveUrl: (url: string) => void = () => {};
            vi.mocked(signedPublicationDownloadUrl).mockReturnValue(new Promise((resolve) => (resolveUrl = resolve)));
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            let download: Promise<void> = Promise.resolve();
            act(() => {
                download = result.current.downloadItem(file);
            });
            expect(result.current.downloadingKeys.has(file.key)).toBe(true);
            await act(async () => {
                resolveUrl('https://signed/f');
                await download;
            });
            expect(result.current.downloadingKeys.has(file.key)).toBe(false);
        });

        it('uses the generic message when the server message is not text', async () => {
            vi.mocked(signedPublicationDownloadUrl).mockRejectedValueOnce({ response: { data: { message: 42 } } });
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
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

        describe('getUrl handed to the download', () => {
            const getUrlFor = async (options: Parameters<typeof usePublicationDownloads>[0]) => {
                const { result } = renderHook(() => usePublicationDownloads(options));
                act(() => result.current.downloadEntries([entry], 'data', 'k'));
                await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
                return vi.mocked(downloadCollection).mock.calls[0][0].getUrl;
            };

            it('gives the public bucket url', async () => {
                const getUrl = await getUrlFor({ bucketName: 'bkt', rootPrefix: 'root', loadLevel });
                await expect(getUrl(file, new AbortController().signal)).resolves.toBe(
                    'https://bkt.s3.amazonaws.com/root/project/a.txt'
                );
            });

            it('gives the signed url for a publication', async () => {
                vi.mocked(signedPublicationDownloadUrl).mockResolvedValue('https://signed/f');
                const getUrl = await getUrlFor(publicationOptions);
                const signal = new AbortController().signal;
                await expect(getUrl(file, signal)).resolves.toBe('https://signed/f');
                expect(signedPublicationDownloadUrl).toHaveBeenCalledWith(
                    'pub',
                    { groupId: 'g', groupIndex: 2 },
                    file.key,
                    signal
                );
            });

            it('fails when there is no publication and no bucket', async () => {
                const getUrl = await getUrlFor({ loadLevel });
                await expect(getUrl(file, new AbortController().signal)).rejects.toThrow(
                    'No download URL is available.'
                );
                expect(signedPublicationDownloadUrl).not.toHaveBeenCalled();
            });
        });

        it('lets a second download start once the first has finished', async () => {
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionKey).toBeNull());
            act(() => result.current.downloadEntries([entry], 'other', 'k2'));
            await waitFor(() => expect(downloadCollection).toHaveBeenCalledTimes(2));
        });

        describe('with a folder picker', () => {
            let resolvePicker: (directory: FileSystemDirectoryHandle) => void;
            let rejectPicker: (reason: unknown) => void;
            let picker: ReturnType<typeof vi.fn>;

            const startFolderDownload = () => {
                const rendered = renderHook(() => usePublicationDownloads(publicationOptions));
                act(() => rendered.result.current.downloadEntries([entry], 'data', 'k'));
                act(() => rendered.result.current.startPendingDownload('folder'));
                return rendered.result;
            };

            beforeEach(() => {
                picker = vi.fn(
                    () =>
                        new Promise<FileSystemDirectoryHandle>((resolve, reject) => {
                            resolvePicker = resolve;
                            rejectPicker = reject;
                        })
                );
                vi.mocked(getDirectoryPicker).mockReturnValue(picker as never);
            });

            it('ignores a second start while the first is waiting on the picker', async () => {
                const result = startFolderDownload();
                await waitFor(() => expect(picker).toHaveBeenCalledTimes(1));
                act(() => result.current.startPendingDownload('folder'));
                expect(picker).toHaveBeenCalledTimes(1);
            });

            it('never opens the picker for a ZIP', async () => {
                const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
                act(() => result.current.downloadEntries([entry], 'data', 'k'));
                act(() => result.current.startPendingDownload('zip'));
                await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
                expect(picker).not.toHaveBeenCalled();
                expect(downloadCollection).toHaveBeenCalledWith(expect.objectContaining({ directory: undefined }));
            });

            it('stops when the download is cancelled while the picker is open', async () => {
                const result = startFolderDownload();
                await waitFor(() => expect(picker).toHaveBeenCalled());
                act(() => result.current.cancelDownload());
                await act(async () => resolvePicker({} as FileSystemDirectoryHandle));
                expect(downloadCollection).not.toHaveBeenCalled();
                expect(result.current.collectionStatus).toBe('Download cancelled.');
            });

            it('shows cancelled, not the picker error, when the picker rejects after a cancel', async () => {
                const result = startFolderDownload();
                await waitFor(() => expect(picker).toHaveBeenCalled());
                act(() => result.current.cancelDownload());
                await act(async () => rejectPicker(new DOMException('x', 'AbortError')));
                expect(result.current.pickerError).toBe('');
                expect(result.current.collectionStatus).toBe('Download cancelled.');
            });

            it('says a cancelled folder download kept the files already saved', async () => {
                picker.mockResolvedValue({});
                vi.mocked(downloadCollection).mockImplementation(
                    ({ signal }) =>
                        new Promise((_resolve, reject) =>
                            signal.addEventListener('abort', () => reject(new DOMException('x', 'AbortError')))
                        )
                );
                const result = startFolderDownload();
                await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
                act(() => result.current.cancelDownload());
                await waitFor(() =>
                    expect(result.current.collectionStatus).toBe(
                        'Download cancelled. Files already saved remain in the destination folder.'
                    )
                );
            });
        });

        it('counts an abort as cancelled even when the error is not an AbortError', async () => {
            vi.mocked(downloadCollection).mockImplementation(
                ({ signal }) =>
                    new Promise((_resolve, reject) =>
                        signal.addEventListener('abort', () => reject(new Error('stopped')))
                    )
            );
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionKey).toBe('k'));
            act(() => result.current.cancelDownload());
            await waitFor(() => expect(result.current.collectionStatus).toBe('Download cancelled.'));
            expect(result.current.downloadError).toBeNull();
        });

        it('counts an AbortError as cancelled even when this download was not aborted', async () => {
            vi.mocked(downloadCollection).mockRejectedValue(new DOMException('x', 'AbortError'));
            const { result } = renderHook(() => usePublicationDownloads(publicationOptions));
            act(() => result.current.downloadEntries([entry], 'data', 'k'));
            await waitFor(() => expect(result.current.collectionStatus).toBe('Download cancelled.'));
            expect(result.current.downloadError).toBeNull();
        });
    });
});
