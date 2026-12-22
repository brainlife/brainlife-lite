import { Box, Checkbox, CircularProgress } from '@mui/material';
import { File, Folder, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readRemoteText } from '@/lib/remoteFile';
import * as pathSx from '@/ui/pathBrowser.consts';
import * as s3Sx from './PublicS3PathBrowser.consts';
import { flashingRowSx } from './PublicS3PathBrowser.flash';
import {
    buildBreadcrumbs,
    formatDate,
    normalizePrefix,
    parentPathWithinRoot,
    parentPrefix,
    parseS3Listing,
    type PublicS3Object,
} from './PublicS3PathBrowser.helpers';
import PublicS3SelectedPaths from './PublicS3SelectedPaths';

interface PublicS3PathBrowserProps {
    bucketName: string;
    rootPrefix: string;
    selectedPaths: string[];
    onChange: (paths: string[]) => void;
}

function PathBrowserNotice({ isLoading, error }: { isLoading: boolean; error: string | null }) {
    if (isLoading) {
        return (
            <Box sx={pathSx.pathBrowserNoticeSx}>
                <CircularProgress size={16} />
                <span>Loading objects...</span>
            </Box>
        );
    }
    return <Box sx={pathSx.pathBrowserNoticeSx}>{error || 'No files found in this prefix.'}</Box>;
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

    const [prevNormalizedRoot, setPrevNormalizedRoot] = useState(normalizedRoot);
    if (prevNormalizedRoot !== normalizedRoot) {
        setPrevNormalizedRoot(normalizedRoot);
        setCurrentPath(normalizedRoot);
    }

    const loadObjects = useCallback(async () => {
        if (!bucketName) return;

        const requestId = ++loadRequestRef.current;
        setIsLoading(true);
        setError(null);
        setLoadedPath('');

        try {
            const url = `https://${bucketName}.s3.amazonaws.com/?list-type=2&prefix=${encodeURIComponent(currentPath)}&delimiter=/`;
            const { ok, status, text } = await readRemoteText(url);
            if (!ok) throw new Error(`Failed to load S3 objects (${status})`);

            const nextItems = parseS3Listing(text, currentPath);

            if (requestId !== loadRequestRef.current) return;
            setItems(nextItems);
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
        setSearch('');
        setFlashPath(null);
        setPendingJumpPath(path);
        setCurrentPath(parentPrefix(path, normalizedRoot));
    };

    useEffect(() => {
        if (!pendingJumpPath || isLoading || loadedPath !== currentPath) return;
        const row = rowRefs.current.get(pendingJumpPath);
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-chain-state-updates -- the jump waits for the new folder's rows to be in the DOM before it scrolls
        setPendingJumpPath(null);
        if (!row) return;

        if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
        // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state -- the flash starts with the scroll, once the row is in the DOM, and a timer ends it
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
        setCurrentPath(parentPathWithinRoot(currentPath, normalizedRoot));
    };

    return (
        <Box sx={s3Sx.root}>
            <Box sx={s3Sx.toolbar}>
                <Box
                    component="button"
                    type="button"
                    sx={pathSx.pathBrowserNavSx}
                    onClick={navigateUp}
                    disabled={!canNavigateUp}
                >
                    Up
                </Box>
                <Box sx={pathSx.pathBrowserCrumbsSx}>
                    {breadcrumbs.map((crumb, index) => (
                        <Box
                            component="button"
                            key={`${crumb.path}-${index}`}
                            type="button"
                            sx={pathSx.pathBrowserCrumbSx}
                            onClick={() => setCurrentPath(crumb.path)}
                        >
                            {crumb.label}
                        </Box>
                    ))}
                </Box>
            </Box>

            {selectedPaths.length > 0 && (
                <PublicS3SelectedPaths
                    selectedPaths={selectedPaths}
                    getLabel={relativePath}
                    onPathJump={jumpToPath}
                    onPathRemove={togglePath}
                />
            )}

            <Box component="label" sx={s3Sx.search}>
                <Search size={14} />
                <Box
                    component="input"
                    sx={pathSx.pathBrowserSearchInputSx}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search files and folders"
                />
            </Box>

            <Box sx={s3Sx.table}>
                <Box sx={s3Sx.header}>
                    <span>Name</span>
                    <span>Modified</span>
                </Box>
                {isLoading || error || filteredItems.length === 0 ? (
                    <PathBrowserNotice isLoading={isLoading} error={error} />
                ) : (
                    filteredItems.map((item) => {
                        const absolutePath = `${currentPath}${item.key}${item.isFolder ? '/' : ''}`;
                        return (
                            <Box
                                key={absolutePath}
                                ref={(element: HTMLDivElement | null) => {
                                    if (element) rowRefs.current.set(absolutePath, element);
                                    else rowRefs.current.delete(absolutePath);
                                }}
                                sx={flashPath === absolutePath ? flashingRowSx : s3Sx.row}
                                data-testid="path-browser-row"
                            >
                                <Box sx={pathSx.pathBrowserNameSx}>
                                    <Checkbox
                                        size="small"
                                        checked={selectedPaths.includes(absolutePath)}
                                        onChange={() => togglePath(absolutePath)}
                                        slotProps={{ input: { 'aria-label': item.key } }}
                                    />
                                    <Box
                                        component="button"
                                        type="button"
                                        sx={item.isFolder ? pathSx.pathBrowserFolderItemSx : pathSx.pathBrowserItemSx}
                                        onClick={() => {
                                            if (item.isFolder) setCurrentPath(absolutePath);
                                            else togglePath(absolutePath);
                                        }}
                                    >
                                        {item.isFolder ? <Folder size={14} /> : <File size={14} />}
                                        <Box component="span" sx={pathSx.pathBrowserItemLabelSx}>
                                            {item.key}
                                        </Box>
                                    </Box>
                                </Box>
                                <Box component="span" sx={pathSx.pathBrowserMetaSx}>
                                    {formatDate(item.lastModified)}
                                </Box>
                            </Box>
                        );
                    })
                )}
            </Box>
        </Box>
    );
}

export default PublicS3PathBrowser;
