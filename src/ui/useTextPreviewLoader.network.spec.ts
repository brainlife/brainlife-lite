// @vitest-environment node
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPreviewFromUrl } from './useTextPreviewLoader';

let server: Server;

const serve = async (listener: RequestListener) => {
    server = createServer(listener);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}/notes.txt`;
};

afterEach(() => {
    server.closeAllConnections();
    server.close();
});

describe('loadPreviewFromUrl over a real connection', () => {
    it('reads a small file without changing JSON-looking text', async () => {
        const url = await serve((_request, response) =>
            response.writeHead(200, { 'content-type': 'application/json' }).end('{"a": 1}')
        );
        await expect(loadPreviewFromUrl(url)).resolves.toEqual({
            content: '{"a": 1}',
            contentType: 'application/json',
            byteLength: 8,
        });
    });

    it('refuses a large file from its headers and drops the connection without reading the body', async () => {
        const connectionClosed = vi.fn();
        const url = await serve((_request, response) => {
            response.on('close', connectionClosed);
            response.writeHead(200, { 'content-length': String(5 * 1024 ** 3) });
            // The body never finishes, so a loader that waits for it would time out here.
            response.write('start');
        });
        await expect(loadPreviewFromUrl(url)).rejects.toThrow('Preview limited to files smaller than');
        await vi.waitFor(() => expect(connectionClosed).toHaveBeenCalled());
    });

    it('reports an expired link by its status', async () => {
        const url = await serve((_request, response) => response.writeHead(403).end('expired'));
        await expect(loadPreviewFromUrl(url)).rejects.toThrow('Failed to load preview (403)');
    });

    it('treats a response without a body as an empty file', async () => {
        const url = await serve((_request, response) => response.writeHead(204).end());
        await expect(loadPreviewFromUrl(url)).resolves.toMatchObject({ content: '', byteLength: 0 });
    });
});
