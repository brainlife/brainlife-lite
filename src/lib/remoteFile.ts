import plainHttp from './plainHttp';

// Callers write their own error messages from `ok` and `status`, so no status is thrown as an error.
const acceptAnyStatus = () => true;
const isOk = (status: number) => status >= 200 && status < 300;

/** Asks for a file's headers only. `size` is 0 when the server does not send one. */
export async function readRemoteFileInfo(url: string) {
    const { status, headers } = await plainHttp.head(url, { validateStatus: acceptAnyStatus });
    return {
        ok: isOk(status),
        status,
        size: Number(headers['content-length']) || 0,
        supportsRanges: /bytes/i.test(String(headers['accept-ranges'] ?? '')),
    };
}

/** Reads a whole file, or the part that a `Range` value such as `bytes=0-99` names. */
export async function readRemoteBytes(url: string, range?: string) {
    const { status, data } = await plainHttp.get<ArrayBuffer>(url, {
        responseType: 'arraybuffer',
        headers: range ? { Range: range } : {},
        validateStatus: acceptAnyStatus,
    });
    return { ok: isOk(status), status, bytes: data };
}

/** Reads a file as UTF-8 text, without cookies. */
export async function readRemoteText(
    url: string,
    { signal, cache }: { signal?: AbortSignal; cache?: RequestCache } = {}
) {
    const { status, data } = await plainHttp.get<string>(url, {
        // `cache` only works with the fetch adapter.
        adapter: 'fetch',
        fetchOptions: { cache },
        withCredentials: false,
        responseType: 'text',
        validateStatus: acceptAnyStatus,
        signal,
    });
    return { ok: isOk(status), status, text: data };
}

/** Returns once the headers arrive, so the caller can check them and cancel `body` before it downloads. */
export async function openRemoteFile(url: string) {
    const { status, headers, data } = await plainHttp.get<ReadableStream<Uint8Array> | null>(url, {
        adapter: 'fetch',
        responseType: 'stream',
        validateStatus: acceptAnyStatus,
    });
    return {
        ok: isOk(status),
        status,
        contentType: String(headers['content-type'] ?? ''),
        size: Number(headers['content-length']) || 0,
        body: data,
    };
}
