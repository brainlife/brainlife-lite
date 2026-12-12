import { Checkbox, CircularProgress } from '@mui/material';
import { File, Folder, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface PublicS3Object {
    key: string;
    size?: number;
    lastModified?: string;
    isFolder: boolean;
}

interface PublicS3PathBrowserProps {
    bucketName: string;
    rootPrefix: string;
    selectedPaths: string[];
    onChange: (paths: string[]) => void;
}

function normalizePrefix(prefix: string) {
    const trimmed = prefix.trim().replace(/^\/+/, '');
    if (!trimmed) return '';
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

function formatDate(date?: string) {
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    return parsed.toLocaleDateString();
}

function buildBreadcrumbs(rootPrefix: string, currentPath: string) {
    const root = normalizePrefix(rootPrefix);
    const relative = currentPath.startsWith(root) ? currentPath.slice(root.length) : currentPath;
    const parts = relative.split('/').filter(Boolean);
    const breadcrumbs = [{ label: root.replace(/\/$/, '') || 'root', path: root }];
    let running = root;
    parts.forEach((part) => {
        running += `${part}/`;
        breadcrumbs.push({ label: part, path: running });
    });
    return breadcrumbs;
}

function PublicS3PathBrowser({ bucketName, rootPrefix, selectedPaths, onChange }: PublicS3PathBrowserProps) {
    const normalizedRoot = useMemo(() => normalizePrefix(rootPrefix), [rootPrefix]);
    const [currentPath, setCurrentPath] = useState(normalizedRoot);
    const [loadedPath, setLoadedPath] = useState('');
    const [items, setItems] = useState<PublicS3Object[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [pendingJumpPath, setPendingJumpPath] = useState<string | null>(null);
    const [flashPath, setFlashPath] = useState<string | null>(null);
    const rowRefs = useRef(new Map<string, HTMLDivElement>());
    const flashTimerRef = useRef<number | null>(null);
    const loadRequestRef = useRef(0);

    useEffect(() => {
        setCurrentPath(normalizedRoot);
    }, [normalizedRoot]);

    const loadObjects = useCallback(async () => {
        if (!bucketName) return;

        const requestId = ++loadRequestRef.current;
        setIsLoading(true);
        setError(null);
        setLoadedPath('');

        try {
            const url = `https://${bucketName}.s3.amazonaws.com/?list-type=2&prefix=${encodeURIComponent(currentPath)}&delimiter=/`;
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to load S3 objects (${response.status})`);

            const xmlText = await response.text();
            const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
            const xmlError = xml.querySelector('Error > Message')?.textContent;
            if (xmlError) throw new Error(xmlError);

            const nextItems: PublicS3Object[] = [];
            xml.querySelectorAll('CommonPrefixes').forEach((element) => {
                const prefix = element.querySelector('Prefix')?.textContent || '';
                if (!prefix || prefix === currentPath) return;
                const name = prefix.slice(currentPath.length).replace(/\/$/, '');
                if (!name) return;
                nextItems.push({ key: name, isFolder: true });
            });

            xml.querySelectorAll('Contents').forEach((element) => {
                const key = element.querySelector('Key')?.textContent || '';
                if (!key || key === currentPath || key.endsWith('/')) return;
                const name = key.slice(currentPath.length);
                if (!name || name.includes('/')) return;
                nextItems.push({
                    key: name,
                    isFolder: false,
                    size: Number(element.querySelector('Size')?.textContent || 0),
                    lastModified: element.querySelector('LastModified')?.textContent || undefined,
                });
            });

            if (requestId !== loadRequestRef.current) return;
            setItems(
                nextItems.sort((left, right) => {
                    if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
                    return left.key.localeCompare(right.key);
                })
            );
            setLoadedPath(currentPath);
        } catch (caught) {
            if (requestId !== loadRequestRef.current) return;
            setError(caught instanceof Error ? caught.message : 'Failed to load S3 paths');
            setItems([]);
            setLoadedPath(currentPath);
        } finally {
            if (requestId === loadRequestRef.current) setIsLoading(false);
        }
    }, [bucketName, currentPath]);

    useEffect(() => {
        void loadObjects();
    }, [loadObjects]);

    const filteredItems = useMemo(
        () => items.filter((item) => item.key.toLowerCase().includes(search.toLowerCase())),
        [items, search]
    );

    const breadcrumbs = useMemo(() => buildBreadcrumbs(normalizedRoot, currentPath), [currentPath, normalizedRoot]);

    const togglePath = (path: string) => {
        const next = new Set(selectedPaths);
        if (next.has(path)) next.delete(path);
        else next.add(path);
        onChange(Array.from(next).sort((left, right) => left.localeCompare(right)));
    };

    const relativePath = (path: string) =>
        path.startsWith(normalizedRoot) ? path.slice(normalizedRoot.length) || path : path;

    const jumpToPath = (path: string) => {
        if (!path.startsWith(normalizedRoot)) return;
        const trimmed = path.replace(/\/$/, '');
        const separatorIndex = trimmed.lastIndexOf('/');
        const parentPath = separatorIndex >= 0 ? trimmed.slice(0, separatorIndex + 1) : normalizedRoot;
        setSearch('');
        setFlashPath(null);
        setPendingJumpPath(path);
        setCurrentPath(parentPath.startsWith(normalizedRoot) ? parentPath : normalizedRoot);
    };

    useEffect(() => {
        if (!pendingJumpPath || isLoading || loadedPath !== currentPath) return;
        const row = rowRefs.current.get(pendingJumpPath);
        setPendingJumpPath(null);
        if (!row) return;

        if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
        setFlashPath(pendingJumpPath);
        window.requestAnimationFrame(() => row.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        flashTimerRef.current = window.setTimeout(() => {
            setFlashPath(null);
            flashTimerRef.current = null;
        }, 1500);
    }, [currentPath, isLoading, loadedPath, pendingJumpPath]);

    useEffect(
        () => () => {
            if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
        },
        []
    );

    const canNavigateUp = currentPath !== normalizedRoot;

    const navigateUp = () => {
        if (!canNavigateUp) return;
        const trimmed = currentPath.replace(/\/$/, '');
        const parts = trimmed.split('/').filter(Boolean);
        parts.pop();
        const nextPath = parts.length ? `${parts.join('/')}/` : '';
        if (nextPath.length >= normalizedRoot.length && nextPath.startsWith(normalizedRoot)) {
            setCurrentPath(nextPath);
        } else {
            setCurrentPath(normalizedRoot);
        }
    };

    return (
        <div className="pub2-path-browser">
            <div className="pub2-path-browser-toolbar">
                <button type="button" className="pub2-path-browser-nav" onClick={navigateUp} disabled={!canNavigateUp}>
                    Up
                </button>
                <div className="pub2-path-browser-crumbs">
                    {breadcrumbs.map((crumb, index) => (
                        <button
                            key={`${crumb.path}-${index}`}
                            type="button"
                            className="pub2-path-browser-crumb"
                            onClick={() => setCurrentPath(crumb.path)}
                        >
                            {crumb.label}
                        </button>
                    ))}
                </div>
            </div>

            {selectedPaths.length > 0 && (
                <div className="pub2-path-browser-summary">
                    <span className="pub2-path-browser-summary-label">Selected paths</span>
                    <div className="pub2-path-browser-summary-chips">
                        {[...selectedPaths]
                            .sort((left, right) => left.localeCompare(right))
                            .map((path) => (
                                <span className="pub2-path-browser-summary-chip" key={path} title={path}>
                                    <button
                                        type="button"
                                        onClick={() => jumpToPath(path)}
                                        title={`Show ${path} in tree`}
                                    >
                                        {relativePath(path)}
                                    </button>
                                    <button
                                        type="button"
                                        className="pub2-path-browser-summary-remove"
                                        onClick={() => togglePath(path)}
                                        title={`Remove ${path}`}
                                        aria-label={`Remove ${path}`}
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            ))}
                    </div>
                </div>
            )}

            <label className="pub2-path-browser-search">
                <Search size={14} />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search files and folders"
                />
            </label>

            <div className="pub2-path-browser-table pub2-path-browser-table--limited">
                <div className="pub2-path-browser-header">
                    <span>Name</span>
                    <span>Modified</span>
                </div>
                {isLoading ? (
                    <div className="pub2-path-browser-loading">
                        <CircularProgress size={16} />
                        <span>Loading objects...</span>
                    </div>
                ) : error ? (
                    <div className="pub2-path-browser-empty">{error}</div>
                ) : filteredItems.length === 0 ? (
                    <div className="pub2-path-browser-empty">No files found in this prefix.</div>
                ) : (
                    filteredItems.map((item) => {
                        const absolutePath = `${currentPath}${item.key}${item.isFolder ? '/' : ''}`;
                        return (
                            <div
                                key={absolutePath}
                                ref={(element) => {
                                    if (element) rowRefs.current.set(absolutePath, element);
                                    else rowRefs.current.delete(absolutePath);
                                }}
                                className={`pub2-path-browser-row${flashPath === absolutePath ? ' is-flashing' : ''}`}
                            >
                                <div className="pub2-path-browser-name">
                                    <Checkbox
                                        size="small"
                                        checked={selectedPaths.includes(absolutePath)}
                                        onChange={() => togglePath(absolutePath)}
                                        slotProps={{ input: { 'aria-label': item.key } }}
                                    />
                                    <button
                                        type="button"
                                        className={`pub2-path-browser-item${item.isFolder ? ' is-folder' : ''}`}
                                        onClick={() => {
                                            if (item.isFolder) setCurrentPath(absolutePath);
                                            else togglePath(absolutePath);
                                        }}
                                    >
                                        {item.isFolder ? <Folder size={14} /> : <File size={14} />}
                                        <span>{item.key}</span>
                                    </button>
                                </div>
                                <span className="pub2-path-browser-meta">{formatDate(item.lastModified)}</span>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

export default PublicS3PathBrowser;
