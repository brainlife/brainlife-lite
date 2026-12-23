import plainHttp from '@/lib/plainHttp';

export interface DownloadEntry {
    key: string;
    isFolder: boolean;
    size?: number;
    url?: string;
}

export interface DownloadLevel {
    folders: DownloadEntry[];
    files: DownloadEntry[];
}

// ZIPs must fit in browser memory. Large microscopy datasets use streaming disk writes instead.
const MAX_ZIP_BYTES = 256 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 60000;
const ZIP_LIMIT_MESSAGE =
    'This download is too large for a browser ZIP. Use Chrome or Edge to save it directly to a folder.';

export function getDirectoryPicker() {
    return (
        window as Window & {
            showDirectoryPicker?: (options: {
                mode: 'readwrite';
                id?: string;
                startIn?: 'downloads';
            }) => Promise<FileSystemDirectoryHandle>;
        }
    ).showDirectoryPicker;
}

export function downloadPath(key: string, bucketName?: string, rootPrefix = ''): string {
    const prefix = rootPrefix.replace(/^\/+|\/+$/g, '');
    const fullKey = prefix && !key.startsWith(`${prefix}/`) ? `${prefix}/${key}` : key;
    return bucketName ? `s3://${bucketName}/${fullKey}` : key;
}

function pathParts(path: string): string[] {
    const parts = path.replace(/\/$/, '').split('/');
    if (parts.some((part) => !part || part === '.' || part === '..' || part.includes('\\') || part.includes('\0'))) {
        throw new Error(`Cannot safely save path: ${path}`);
    }
    return parts;
}

function commonParent(entries: DownloadEntry[]): string {
    const parents = entries.map((entry) => pathParts(entry.key).slice(0, -1));
    const common = parents[0] || [];
    while (common.length && !parents.every((parts) => common.every((part, index) => part === parts[index]))) {
        common.pop();
    }
    return common.length ? `${common.join('/')}/` : '';
}

function saveDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function downloadCollection({
    entries,
    name,
    directory,
    loadLevel,
    getUrl,
    signal,
    onProgress,
}: {
    entries: DownloadEntry[];
    name: string;
    directory?: FileSystemDirectoryHandle;
    loadLevel: (prefix: string, signal: AbortSignal) => Promise<DownloadLevel>;
    getUrl: (entry: DownloadEntry, signal: AbortSignal) => Promise<string>;
    signal: AbortSignal;
    onProgress: (message: string) => void;
}): Promise<void> {
    signal.throwIfAborted();
    entries.forEach((entry) => pathParts(entry.key));
    const parent =
        directory &&
        entries.length === 1 &&
        entries[0].isFolder &&
        name === entries[0].key.replace(/\/$/, '').split('/').pop()
            ? `${entries[0].key.replace(/\/$/, '')}/`
            : commonParent(entries);
    const safeName =
        Array.from(name.replace(/[<>:"/\\|?*]/g, '_'))
            .map((character) => (character.charCodeAt(0) < 32 ? '_' : character))
            .join('')
            .replace(/^\.+$/, '_') || 'dataset';
    const zip = directory ? undefined : new (await import('jszip')).default();
    // A new subfolder prevents overwriting an earlier download in the chosen destination.
    let destination = directory;
    if (directory) {
        for (let suffix = 0; ; suffix++) {
            signal.throwIfAborted();
            const folderName = `${safeName}${suffix ? ` (${suffix})` : ''}`;
            try {
                await directory.getDirectoryHandle(folderName);
            } catch (error) {
                if (!(error instanceof DOMException) || error.name !== 'NotFoundError') throw error;
                destination = await directory.getDirectoryHandle(folderName, { create: true });
                break;
            }
        }
    }

    const getDirectory = async (parts: string[]) => {
        let handle = destination!;
        for (const part of parts) handle = await handle.getDirectoryHandle(part, { create: true });
        return handle;
    };
    const pending = [...entries];
    const visited = new Set<string>();
    let bytes = 0;
    let count = 0;
    while (pending.length) {
        signal.throwIfAborted();
        const entry = pending.pop()!;
        if (visited.has(entry.key)) continue;
        visited.add(entry.key);
        if (zip && visited.size > MAX_ZIP_ENTRIES) throw new Error(ZIP_LIMIT_MESSAGE);
        const relative = entry.key.slice(parent.length);
        const parts = relative ? pathParts(relative) : [];
        if (entry.isFolder) {
            onProgress(`Reading ${relative} · ${count} files downloaded`);
            if (destination) await getDirectory(parts);
            else zip!.folder(relative);
            const prefix = entry.key.endsWith('/') ? entry.key : `${entry.key}/`;
            const level = await loadLevel(prefix, signal);
            // Never traverse outside the selected folder, even if a listing is malformed.
            pending.push(...[...level.folders, ...level.files].filter((child) => child.key.startsWith(prefix)));
            continue;
        }
        if (zip && bytes + (entry.size || 0) > MAX_ZIP_BYTES) {
            throw new Error(ZIP_LIMIT_MESSAGE);
        }
        onProgress(`Downloading ${relative} · ${count} files downloaded`);
        const url = await getUrl(entry, signal);
        signal.throwIfAborted();
        const request = new AbortController();
        const stopRequest = () => request.abort(signal.reason);
        signal.addEventListener('abort', stopRequest);
        try {
            const { status, data: body } = await plainHttp.get<ReadableStream<Uint8Array> | null>(url, {
                adapter: 'fetch',
                responseType: 'stream',
                signal: request.signal,
                validateStatus: () => true,
            });
            if (status < 200 || status >= 300) throw new Error(`Could not download ${relative} (${status}).`);
            if (destination) {
                const handle = await getDirectory(parts.slice(0, -1));
                const file = await handle.getFileHandle(parts[parts.length - 1], { create: true });
                const writable = await file.createWritable();
                if (!body) {
                    await writable.abort();
                    throw new Error(`No download data for ${relative}.`);
                }
                // Without preventCancel, a disk failure waits for axios's stream to cancel, which can take forever.
                await body.pipeTo(writable, { signal, preventCancel: true });
            } else {
                // Enforce the memory limit while reading, including objects with missing/incorrect sizes.
                if (!body) throw new Error(`No download data for ${relative}.`);
                const reader = body.getReader();
                const chunks: Uint8Array[] = [];
                try {
                    while (!signal.aborted) {
                        signal.throwIfAborted();
                        const { value, done } = await reader.read();
                        if (done) break;
                        bytes += value.byteLength;
                        if (bytes > MAX_ZIP_BYTES) throw new Error(ZIP_LIMIT_MESSAGE);
                        chunks.push(value);
                    }
                } finally {
                    reader.releaseLock();
                }
                signal.throwIfAborted();
                zip!.file(relative, new Blob(chunks));
            }
        } finally {
            signal.removeEventListener('abort', stopRequest);
            stopRequest();
        }
        count++;
    }
    signal.throwIfAborted();
    if (zip) {
        onProgress(`Creating ZIP · ${count} files`);
        const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' }, () => signal.throwIfAborted());
        signal.throwIfAborted();
        saveDownload(blob, `${safeName}.zip`);
    }
    onProgress(`Downloaded ${count} ${count === 1 ? 'file' : 'files'}${destination ? ` to ${destination.name}` : ''}.`);
}
