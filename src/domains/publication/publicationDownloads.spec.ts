import JSZip from 'jszip';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import { DownloadEntry, downloadCollection, downloadPath } from './publicationDownloads';

vi.mock('@/lib/plainHttp', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(plainHttp.get);
const fileResponse = (body: BodyInit, status = 200) => ({ status, data: new Response(body).body });

const folder = (key: string): DownloadEntry => ({ key, isFolder: true });
const file = (key: string): DownloadEntry => ({ key, isFolder: false, size: 4 });

describe('publication collection downloads', () => {
    let savedBlob: Blob;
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
        get.mockReset().mockImplementation(async () => fileResponse('data'));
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
        expect(get).toHaveBeenCalledTimes(2);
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
        expect(get).not.toHaveBeenCalled();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });

    it('does not save a partial ZIP after a download failure or cancellation', async () => {
        get.mockResolvedValue(fileResponse('denied', 403));
        await expect(downloadCollection({ ...options(), entries: [file('project/data')] })).rejects.toThrow('403');
        const controller = new AbortController();
        controller.abort();
        await expect(downloadCollection({ ...options(), signal: controller.signal })).rejects.toThrow();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
    });

    it('reports the ZIP limit without waiting for the connection to close', async () => {
        const chunk = new Uint8Array(64 * 1024 * 1024);
        const body = new ReadableStream({
            pull: (controller) => controller.enqueue(chunk),
            cancel: () => new Promise(() => {}),
        });
        get.mockResolvedValue({ status: 200, data: body });
        await expect(downloadCollection({ ...options(), entries: [file('project/data')] })).rejects.toThrow(
            'too large for a browser ZIP'
        );
    });
});

describe('copyable publication paths', () => {
    it('includes the bucket and prefix once, preserves spaces and trailing folder slashes', () => {
        expect(downloadPath('root/folder name/', 'bucket', 'root/')).toBe('s3://bucket/root/folder name/');
        expect(downloadPath('file #1.nii', 'bucket', 'root/')).toBe('s3://bucket/root/file #1.nii');
        expect(downloadPath('root/file.nii')).toBe('root/file.nii');
    });
});
