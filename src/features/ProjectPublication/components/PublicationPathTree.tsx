import { Spinner } from '@chakra-ui/react';
import { Download, File, Folder, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface PublicationPathTreeProps {
    paths: unknown[];
    emptyMessage?: string;
    bucketName?: string;
    rootPrefix?: string;
}

interface BrowserItem {
    name: string;
    key: string;
    isFile: boolean;
    isFolder: boolean;
    size?: number;
    lastModified?: string;
    url?: string;
}

interface RootEntry {
    name: string;
    key: string;
    isFolder: boolean;
    url?: string;
}

function normalizeKey(key: string): string {
    return key.trim().replace(/^\/+/, '');
}

function ensureTrailingSlash(key: string): string {
    return key.endsWith('/') ? key : `${key}/`;
}

function coerceRootEntry(rawPath: unknown): RootEntry | null {
    if (typeof rawPath === 'string') {
        const normalized = normalizeKey(rawPath);
        if (!normalized) return null;
        const isFolder = normalized.endsWith('/') || !normalized.split('/').pop()?.includes('.');
        const folderKey = isFolder ? ensureTrailingSlash(normalized) : normalized;
        const name = folderKey.replace(/\/$/, '').split('/').pop() || folderKey;
        return {
            name,
            key: folderKey,
            isFolder,
        };
    }
    if (!rawPath || typeof rawPath !== 'object') return null;

    const candidate = rawPath as {
        path?: unknown;
        key?: unknown;
        name?: unknown;
        isFolder?: unknown;
        url?: unknown;
        downloadUrl?: unknown;
        download_url?: unknown;
    };
    const keyValue =
        (typeof candidate.path === 'string' && candidate.path) ||
        (typeof candidate.key === 'string' && candidate.key) ||
        '';
    const normalizedKey = normalizeKey(keyValue);
    if (!normalizedKey) return null;

    const explicitFolder = typeof candidate.isFolder === 'boolean' ? candidate.isFolder : undefined;
    const inferredFolder =
        explicitFolder !== undefined
            ? explicitFolder
            : normalizedKey.endsWith('/') || !normalizedKey.split('/').pop()?.includes('.');
    const key = inferredFolder ? ensureTrailingSlash(normalizedKey) : normalizedKey;
    const name =
        (typeof candidate.name === 'string' && candidate.name) || key.replace(/\/$/, '').split('/').pop() || key;

    const directUrl =
        (typeof candidate.downloadUrl === 'string' && candidate.downloadUrl) ||
        (typeof candidate.download_url === 'string' && candidate.download_url) ||
        (typeof candidate.url === 'string' && /^https?:\/\//.test(candidate.url) && candidate.url) ||
        undefined;

    return {
        name,
        key,
        isFolder: inferredFolder,
        url: directUrl,
    };
}

function joinS3Url(bucketName: string, key: string): string {
    const encodedKey = key
        .split('/')
        .filter(Boolean)
        .map((segment) => encodeURIComponent(segment))
        .join('/');
    return `https://${bucketName}.s3.amazonaws.com/${encodedKey}`;
}

function normalizePrefix(prefix?: string): string {
    if (!prefix) return '';
    return ensureTrailingSlash(normalizeKey(prefix));
}

function formatSize(size?: number): string {
    if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) return '';
    if (size === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
    const value = size / 1024 ** exponent;
    const decimals = value >= 10 ? 1 : 2;
    return `${value.toFixed(decimals)} ${units[exponent]}`;
}

function PublicationPathTree({
    paths,
    emptyMessage = 'No dataset files configured.',
    bucketName,
    rootPrefix,
}: PublicationPathTreeProps) {
    const [currentFolder, setCurrentFolder] = useState('');
    const [items, setItems] = useState<BrowserItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const normalizedPrefix = useMemo(() => normalizePrefix(rootPrefix), [rootPrefix]);
    const rootEntries = useMemo(() => {
        const dedup = new Map<string, RootEntry>();
        paths.forEach((pathCandidate) => {
            const entry = coerceRootEntry(pathCandidate);
            if (!entry) return;
            if (!dedup.has(entry.key)) dedup.set(entry.key, entry);
        });
        return Array.from(dedup.values()).sort((left, right) => {
            if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
            return left.name.localeCompare(right.name);
        });
    }, [paths]);

    const selectedRootPrefixes = useMemo(
        () => rootEntries.filter((entry) => entry.isFolder).map((entry) => entry.key),
        [rootEntries]
    );

    const findActiveRoot = useCallback(
        (folder: string) => {
            if (!folder) return undefined;
            return selectedRootPrefixes
                .filter((prefix) => folder.startsWith(prefix))
                .sort((a, b) => b.length - a.length)[0];
        },
        [selectedRootPrefixes]
    );

    const loadObjects = useCallback(async () => {
        if (!bucketName || !currentFolder) {
            setItems([]);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const url = `https://${bucketName}.s3.amazonaws.com/?list-type=2&prefix=${encodeURIComponent(currentFolder)}&delimiter=/`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to load S3 objects (${response.status})`);

            const xmlText = await response.text();
            const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
            const xmlError = xml.querySelector('Error > Message')?.textContent;
            if (xmlError) throw new Error(xmlError);

            const activeRoot = findActiveRoot(currentFolder);
            const isAllowed = (key: string) => {
                if (!activeRoot) return false;
                return key.startsWith(activeRoot);
            };

            const nextItems: BrowserItem[] = [];

            xml.querySelectorAll('CommonPrefixes').forEach((element) => {
                const prefix = element.querySelector('Prefix')?.textContent || '';
                if (!prefix || prefix === currentFolder || !isAllowed(prefix)) return;
                const name = prefix.slice(currentFolder.length).replace(/\/$/, '');
                if (!name) return;
                nextItems.push({
                    name,
                    key: prefix,
                    isFile: false,
                    isFolder: true,
                });
            });

            xml.querySelectorAll('Contents').forEach((element) => {
                const key = element.querySelector('Key')?.textContent || '';
                if (!key || key === currentFolder || key.endsWith('/') || !isAllowed(key)) return;
                const relative = key.slice(currentFolder.length);
                if (!relative || relative.includes('/')) return;
                nextItems.push({
                    name: relative,
                    key,
                    isFile: true,
                    isFolder: false,
                    size: Number(element.querySelector('Size')?.textContent || 0),
                    lastModified: element.querySelector('LastModified')?.textContent || undefined,
                });
            });

            setItems(
                nextItems.sort((left, right) => {
                    if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
                    return left.name.localeCompare(right.name);
                })
            );
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Failed to load dataset files');
            setItems([]);
        } finally {
            setIsLoading(false);
        }
    }, [bucketName, currentFolder, findActiveRoot]);

    useEffect(() => {
        setCurrentFolder('');
    }, [paths]);

    useEffect(() => {
        loadObjects();
    }, [loadObjects]);

    const rootItems = useMemo<BrowserItem[]>(
        () =>
            rootEntries.map((entry) => ({
                name: entry.name,
                key: entry.key,
                isFile: !entry.isFolder,
                isFolder: entry.isFolder,
                url: entry.url,
            })),
        [rootEntries]
    );

    const visibleItems = useMemo(() => {
        const sourceItems = currentFolder ? items : rootItems;
        return sourceItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    }, [currentFolder, items, rootItems, search]);

    const breadcrumbs = useMemo(() => {
        if (!currentFolder) return [] as Array<{ label: string; path: string }>;
        const activeRoot = findActiveRoot(currentFolder);
        if (!activeRoot) return [];

        const rootLabel = rootEntries.find((entry) => entry.key === activeRoot)?.name || activeRoot;
        const relative = currentFolder.slice(activeRoot.length).replace(/\/$/, '');
        const crumbs: Array<{ label: string; path: string }> = [{ label: rootLabel, path: activeRoot }];

        if (!relative) return crumbs;

        let running = activeRoot;
        relative.split('/').forEach((segment) => {
            running = `${running}${segment}/`;
            crumbs.push({ label: segment, path: running });
        });
        return crumbs;
    }, [currentFolder, findActiveRoot, rootEntries]);

    if (!paths.length || rootEntries.length === 0) {
        return <div className="publication-path-tree-empty">{emptyMessage}</div>;
    }

    const resolveDownloadUrl = (item: BrowserItem) => {
        if (item.url) return item.url;
        if (!bucketName) return undefined;
        const key =
            normalizedPrefix && item.key.startsWith(normalizedPrefix) ? item.key : `${normalizedPrefix}${item.key}`;
        return joinS3Url(bucketName, key);
    };

    const canGoUp = !!currentFolder;
    const handleGoUp = () => {
        if (!currentFolder) return;

        const activeRoot = findActiveRoot(currentFolder);
        if (!activeRoot) {
            setCurrentFolder('');
            return;
        }

        if (currentFolder === activeRoot) {
            setCurrentFolder('');
            return;
        }

        const trimmed = currentFolder.replace(/\/$/, '');
        const parentSegments = trimmed.split('/').filter(Boolean);
        parentSegments.pop();
        const parent = parentSegments.length ? `${parentSegments.join('/')}/` : '';
        if (!parent || parent.length < activeRoot.length || !parent.startsWith(activeRoot)) {
            setCurrentFolder(activeRoot);
            return;
        }
        setCurrentFolder(parent);
    };

    return (
        <div className="pub2-path-browser">
            <div className="pub2-path-browser-toolbar">
                <button type="button" className="pub2-path-browser-nav" onClick={handleGoUp} disabled={!canGoUp}>
                    Up
                </button>
                <div className="pub2-path-browser-crumbs">
                    <button type="button" className="pub2-path-browser-crumb" onClick={() => setCurrentFolder('')}>
                        Shared
                    </button>
                    {breadcrumbs.map((crumb) => (
                        <button
                            key={`${crumb.path}-${crumb.label}`}
                            type="button"
                            className="pub2-path-browser-crumb"
                            onClick={() => setCurrentFolder(crumb.path)}
                        >
                            {crumb.label}
                        </button>
                    ))}
                </div>
            </div>

            <label className="pub2-path-browser-search">
                <Search size={14} />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search files and folders"
                />
            </label>

            <div className="pub2-path-browser-table">
                <div className="pub2-path-browser-header">
                    <span>Name</span>
                    <span>Size</span>
                </div>

                {isLoading ? (
                    <div className="pub2-path-browser-loading">
                        <Spinner size="sm" />
                        <span>Loading objects...</span>
                    </div>
                ) : error ? (
                    <div className="pub2-path-browser-empty">{error}</div>
                ) : !visibleItems.length ? (
                    <div className="pub2-path-browser-empty">No files found in this location.</div>
                ) : (
                    visibleItems.map((item) => {
                        const downloadUrl = item.isFile ? resolveDownloadUrl(item) : undefined;
                        return (
                            <div key={item.key} className="pub2-path-browser-row">
                                <div className="pub2-path-browser-name">
                                    <button
                                        type="button"
                                        className={`pub2-path-browser-item${item.isFolder ? ' is-folder' : ''}`}
                                        onClick={() => {
                                            if (item.isFolder) setCurrentFolder(item.key);
                                        }}
                                    >
                                        {item.isFolder ? <Folder size={14} /> : <File size={14} />}
                                        <span>{item.name}</span>
                                    </button>

                                    {item.isFile &&
                                        (downloadUrl ? (
                                            <a
                                                className="pub2-path-browser-download"
                                                href={downloadUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={`Download ${item.name}`}
                                            >
                                                <Download size={14} />
                                            </a>
                                        ) : (
                                            <span
                                                className="pub2-path-browser-download is-disabled"
                                                title="No download URL"
                                            >
                                                <Download size={14} />
                                            </span>
                                        ))}
                                </div>

                                <span className="pub2-path-browser-meta">
                                    {item.isFile ? formatSize(item.size) : ''}
                                </span>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

export default PublicationPathTree;
