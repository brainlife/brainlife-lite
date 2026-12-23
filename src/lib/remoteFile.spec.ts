// @vitest-environment node
import { createServer, type IncomingMessage, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openRemoteFile, readRemoteBytes, readRemoteFileInfo, readRemoteText } from './remoteFile';

let server: Server;
let requests: IncomingMessage[] = [];

const serve = async (respond: RequestListener) => {
    server = createServer((request, response) => {
        requests.push(request);
        respond(request, response);
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    return `http://127.0.0.1:${(server.address() as AddressInfo).port}/file`;
};

afterEach(() => {
    vi.unstubAllGlobals();
    requests = [];
    server.closeAllConnections();
    server.close();
});

describe('readRemoteFileInfo', () => {
    it('asks for the headers only', async () => {
        const url = await serve((_request, response) =>
            response.writeHead(200, { 'content-length': '50', 'accept-ranges': 'Bytes' }).end()
        );
        expect(await readRemoteFileInfo(url)).toEqual({ ok: true, status: 200, size: 50, supportsRanges: true });
        expect(requests[0].method).toBe('HEAD');
    });

    it('returns a failure instead of throwing, with no size or range support when the server names none', async () => {
        const url = await serve((_request, response) => response.writeHead(404).end());
        expect(await readRemoteFileInfo(url)).toEqual({ ok: false, status: 404, size: 0, supportsRanges: false });
    });
});

describe('readRemoteBytes', () => {
    it('reads the named range', async () => {
        const url = await serve((_request, response) => response.writeHead(206).end(Buffer.from([1, 2])));
        const { ok, bytes } = await readRemoteBytes(url, 'bytes=0-1');
        expect(ok).toBe(true);
        expect([...new Uint8Array(bytes)]).toEqual([1, 2]);
        expect(requests[0].headers.range).toBe('bytes=0-1');
    });

    it('sends no Range header for a whole file', async () => {
        const url = await serve((_request, response) => response.end('abc'));
        await readRemoteBytes(url);
        expect(requests[0].headers.range).toBeUndefined();
    });
});

describe('readRemoteText', () => {
    it('keeps JSON-looking text as text and returns failures', async () => {
        const url = await serve((_request, response) => response.writeHead(403).end('{"a":1}'));
        expect(await readRemoteText(url)).toEqual({ ok: false, status: 403, text: '{"a":1}' });
        expect(requests[0].headers['content-type']).toBeUndefined();
        expect(requests[0].headers.authorization).toBeUndefined();
    });

    it('passes the cache mode to the request and sends no cookies', async () => {
        const fetchMock = vi.fn<(request: Request) => Promise<Response>>(async () => new Response('ok'));
        vi.stubGlobal('fetch', fetchMock);
        await readRemoteText('https://bucket.example/', { cache: 'no-store' });
        expect(fetchMock.mock.calls[0][0]).toMatchObject({ cache: 'no-store', credentials: 'omit' });
        await readRemoteText('https://bucket.example/');
        expect(fetchMock.mock.calls[1][0].cache).toBe('default');
    });

    it('stops when the signal aborts', async () => {
        const url = await serve(() => {});
        const controller = new AbortController();
        const reading = expect(readRemoteText(url, { signal: controller.signal })).rejects.toThrow('aborted');
        await vi.waitFor(() => expect(requests).toHaveLength(1));
        controller.abort();
        await reading;
    });
});

describe('openRemoteFile', () => {
    it('returns the headers while the body is still arriving', async () => {
        const url = await serve((_request, response) => {
            response.writeHead(200, { 'content-type': 'text/plain', 'content-length': '10' });
            response.write('start');
        });
        const file = await openRemoteFile(url);
        expect(file).toMatchObject({ ok: true, status: 200, contentType: 'text/plain', size: 10 });
        await file.body?.cancel();
    });
});
