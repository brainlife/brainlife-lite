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
