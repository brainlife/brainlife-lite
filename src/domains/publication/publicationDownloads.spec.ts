import JSZip from 'jszip';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DownloadEntry, downloadCollection, downloadPath } from './publicationDownloads';

const folder = (key: string): DownloadEntry => ({ key, isFolder: true });
const file = (key: string): DownloadEntry => ({ key, isFolder: false, size: 4 });

describe('publication collection downloads', () => {
    let savedBlob: Blob;
    const fetchMock = vi.fn<() => Promise<Response>>();
    const getUrl = vi.fn(async (entry: DownloadEntry) => `https://signed.example/${entry.key}`);
    const onProgress = vi.fn();
    const loadLevel = vi.fn();
    const options = () => ({
        entries: [folder('project/subject/')],
        name: 'subject',
        loadLevel,
        getUrl,
        onProgress,
        signal: new AbortController().signal,
    });

    beforeEach(() => {
        vi.clearAllMocks();
        fetchMock.mockReset().mockImplementation(async () => new Response('data'));
        vi.stubGlobal('fetch', fetchMock);
        Object.defineProperty(URL, 'createObjectURL', {
            configurable: true,
            value: vi.fn((blob: Blob) => {
                savedBlob = blob;
                return 'blob:download';
            }),
        });
        Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('preserves nested paths and empty folders, deduplicates overlap, and ignores out-of-scope entries', async () => {
        loadLevel.mockImplementation(async (prefix: string) => {
            if (prefix === 'project/subject/') {
                return {
                    folders: [
                        folder('project/subject/nested/'),
                        folder('project/subject/empty/'),
                        folder('elsewhere/'),
                    ],
                    files: [file('project/subject/data.txt'), file('elsewhere/secret.txt')],
                };
            }
            if (prefix === 'project/subject/nested/') {
                return { folders: [], files: [file('project/subject/nested/data.txt')] };
            }
            return { folders: [], files: [] };
        });

        await downloadCollection({
            ...options(),
            entries: [folder('project/subject/'), folder('project/subject/nested/')],
        });

        const data = await new Promise<ArrayBuffer>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as ArrayBuffer);
            reader.readAsArrayBuffer(savedBlob);
        });
        const zip = await JSZip.loadAsync(data);
        expect(Object.keys(zip.files).sort()).toEqual([
            'subject/',
            'subject/data.txt',
            'subject/empty/',
            'subject/nested/',
            'subject/nested/data.txt',
        ]);
        expect(await zip.file('subject/nested/data.txt')!.async('string')).toBe('data');
        expect(fetchMock).toHaveBeenCalledTimes(2);
        expect(onProgress).toHaveBeenLastCalledWith('Downloaded 2 files.');
    });

    it('streams file bodies to disk without generating a ZIP or buffering the dataset', async () => {
        const writes: Uint8Array[] = [];
        const writable = new WritableStream<Uint8Array>({
            write: (chunk) => {
                writes.push(chunk);
            },
        });
        const getFileHandle = vi.fn(async () => ({ createWritable: async () => writable }));
        const child = { name: 'subject', getDirectoryHandle: vi.fn(), getFileHandle };
        child.getDirectoryHandle.mockResolvedValue(child);
        const getDirectoryHandle = vi
            .fn()
            .mockRejectedValueOnce(new DOMException('missing', 'NotFoundError'))
            .mockResolvedValue(child);
        const directory = { getDirectoryHandle } as unknown as FileSystemDirectoryHandle;
        loadLevel.mockResolvedValue({ folders: [], files: [file('project/subject/data.txt')] });

        await downloadCollection({ ...options(), directory });

        expect(getDirectoryHandle).toHaveBeenLastCalledWith('subject', { create: true });
        expect(new TextDecoder().decode(writes[0])).toBe('data');
        expect(getFileHandle).toHaveBeenCalledWith('data.txt', { create: true });
        expect(URL.createObjectURL).not.toHaveBeenCalled();
        expect(onProgress).toHaveBeenLastCalledWith('Downloaded 1 file to subject.');
    });

    it('rejects unsafe paths and oversized ZIPs before fetching their contents', async () => {
        await expect(downloadCollection({ ...options(), entries: [file('project/../secret')] })).rejects.toThrow(
            'safely'
        );
        await expect(
            downloadCollection({ ...options(), entries: [{ ...file('project/large'), size: 300 * 1024 * 1024 }] })
        ).rejects.toThrow('Chrome or Edge');
        expect(fetchMock).not.toHaveBeenCalled();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });

    it('does not save a partial ZIP after a download failure or cancellation', async () => {
        fetchMock.mockResolvedValue(new Response('denied', { status: 403 }));
        await expect(downloadCollection({ ...options(), entries: [file('project/data')] })).rejects.toThrow('403');
        const controller = new AbortController();
        controller.abort();
        await expect(downloadCollection({ ...options(), signal: controller.signal })).rejects.toThrow();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });
});

describe('copyable publication paths', () => {
    it('includes the bucket and prefix once, preserves spaces and trailing folder slashes', () => {
        expect(downloadPath('root/folder name/', 'bucket', 'root/')).toBe('s3://bucket/root/folder name/');
        expect(downloadPath('file #1.nii', 'bucket', 'root/')).toBe('s3://bucket/root/file #1.nii');
        expect(downloadPath('root/file.nii')).toBe('root/file.nii');
    });
});
