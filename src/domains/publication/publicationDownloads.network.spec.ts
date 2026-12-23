// @vitest-environment node
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadCollection } from './publicationDownloads';

let server: Server;

const serve = async (listener: RequestListener) => {
    server = createServer(listener);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}/scan.nii`;
};

afterEach(() => {
    server.closeAllConnections();
    server.close();
});

const directoryWritingTo = (writable: WritableStream<Uint8Array>) => {
    const folder = { name: 'scan', getFileHandle: async () => ({ createWritable: async () => writable }) };
    return {
        getDirectoryHandle: vi
            .fn()
            .mockRejectedValueOnce(new DOMException('missing', 'NotFoundError'))
            .mockResolvedValue(folder),
    } as unknown as FileSystemDirectoryHandle;
};

const download = (url: string, options: { signal?: AbortSignal; directory?: FileSystemDirectoryHandle } = {}) =>
    downloadCollection({
        entries: [{ key: 'scan.nii', isFolder: false }],
        name: 'scan',
        loadLevel: vi.fn(),
        getUrl: async () => url,
        onProgress: vi.fn(),
        signal: new AbortController().signal,
        ...options,
    });

describe('downloadCollection over a real connection', () => {
    it('writes the first bytes to disk before the server has sent the rest', async () => {
        let finishResponse = () => {};
        const url = await serve((_request, response) => {
            response.write('first');
            finishResponse = () => response.end('rest');
        });
        const written: string[] = [];
        const finished = download(url, {
            directory: directoryWritingTo(
                new WritableStream({ write: (chunk) => void written.push(new TextDecoder().decode(chunk)) })
            ),
        });
        await vi.waitFor(() => expect(written).toEqual(['first']));
        finishResponse();
        await finished;
        expect(written.join('')).toBe('firstrest');
    });

    it.each(['folder', 'zip'])('stops a %s download partway when it is cancelled', async (mode) => {
        const connectionClosed = vi.fn();
        const responseStarted = vi.fn();
        const url = await serve((_request, response) => {
            response.on('close', connectionClosed);
            response.write('first', responseStarted);
        });
        const abortFile = vi.fn();
        const controller = new AbortController();
        const directory = mode === 'folder' ? directoryWritingTo(new WritableStream({ abort: abortFile })) : undefined;
        const finished = download(url, { signal: controller.signal, directory });
        const rejection = expect(finished).rejects.toThrow('aborted');
        await vi.waitFor(() => expect(responseStarted).toHaveBeenCalled());
        controller.abort();
        await rejection;
        await vi.waitFor(() => expect(connectionClosed).toHaveBeenCalled());
        expect(abortFile).toHaveBeenCalledTimes(mode === 'folder' ? 1 : 0);
    });

    it('reports an expired link by its status', async () => {
        const url = await serve((_request, response) => response.writeHead(403).end('<Error>expired</Error>'));
        await expect(download(url)).rejects.toThrow('Could not download scan.nii (403).');
    });

    it.each(['folder', 'zip'])('reports a response without a body in a %s download', async (mode) => {
        const url = await serve((_request, response) => response.writeHead(204).end());
        const abortFile = vi.fn();
        const directory = mode === 'folder' ? directoryWritingTo(new WritableStream({ abort: abortFile })) : undefined;
        await expect(download(url, { directory })).rejects.toThrow('No download data for scan.nii.');
        expect(abortFile).toHaveBeenCalledTimes(mode === 'folder' ? 1 : 0);
    });

    it('reports a disk failure and closes the connection even when the server has gone quiet', async () => {
        const connectionClosed = vi.fn();
        const url = await serve((_request, response) => {
            response.on('close', connectionClosed);
            response.write('first');
        });
        let failWrite: (error: Error) => void = () => {};
        const write = vi.fn(() => new Promise<void>((_resolve, reject) => (failWrite = reject)));
        // Room for more than one chunk, so the pipe is already waiting on the server when the write fails.
        const directory = directoryWritingTo(new WritableStream({ write }, { highWaterMark: 4 }));
        const rejection = expect(download(url, { directory })).rejects.toThrow('disk full');
        await vi.waitFor(() => expect(write).toHaveBeenCalled());
        failWrite(new Error('disk full'));
        await rejection;
        await vi.waitFor(() => expect(connectionClosed).toHaveBeenCalled());
    });

    it('stops at the ZIP limit and closes the connection even when the server sends nothing more', async () => {
        const connectionClosed = vi.fn();
        const eightMegabytes = Buffer.alloc(8 * 1024 * 1024);
        const url = await serve((_request, response) => {
            response.on('close', connectionClosed);
            for (let sent = 0; sent < 256 * 1024 * 1024; sent += eightMegabytes.length) response.write(eightMegabytes);
            response.write('!');
        });
        await expect(download(url)).rejects.toThrow('too large for a browser ZIP');
        await vi.waitFor(() => expect(connectionClosed).toHaveBeenCalled());
    });
});
