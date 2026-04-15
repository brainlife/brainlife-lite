import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box,
    Button,
    Breadcrumbs,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Typography,
    Input,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer,
    Paper,
    Skeleton,
    Alert,
    AlertTitle,
    Link,
} from '@mui/material';
import {
    Folder,
    InsertDriveFile,
    ArrowUpward,
    ArrowDownward,
    Home,
    Dataset,
    Visibility,
    Close,
} from '@mui/icons-material';

interface DandiPathResult {
    path: string;
    version: number;
    aggregate_files: number;
    aggregate_size: number;
    asset: {
        asset_id: string;
        url: string;
    } | null;
}

interface DandiPathsResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: DandiPathResult[];
}

interface DandiDatasetBrowserProps {
    dandisetId: string;
    dandiVersion: string;
    datasetName: string;
}

const NEUROSIFT_BASE = 'https://neurosift.app';

function isNwbFile(name: string) {
    return name.toLowerCase().endsWith('.nwb');
}

function neurosiftUrl(assetId: string) {
    const downloadUrl = `https://api.dandiarchive.org/api/assets/${assetId}/download/`;
    return `${NEUROSIFT_BASE}/?p=/nwb&url=${encodeURIComponent(downloadUrl)}`;
}

function DandiDatasetBrowser({ dandisetId, dandiVersion, datasetName }: DandiDatasetBrowserProps) {
    const [currentPathPrefix, setCurrentPathPrefix] = useState('');
    const [results, setResults] = useState<DandiPathResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'size' | 'files'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [totalCount, setTotalCount] = useState(0);
    const [selectedNwbAssets, setSelectedNwbAssets] = useState<Map<string, string>>(new Map()); // assetId -> name
    const [viewerTabs, setViewerTabs] = useState<{ assetId: string; name: string }[]>([]);
    const [activeViewerAssetId, setActiveViewerAssetId] = useState<string | null>(null);

    const loadPaths = useCallback(
        async (pathPrefix: string) => {
            setLoading(true);
            setError(null);

            try {
                const params = new URLSearchParams({
                    page_size: '1000',
                    path_prefix: pathPrefix,
                });

                const url = `https://api.dandiarchive.org/api/dandisets/${dandisetId}/versions/${dandiVersion}/assets/paths/?${params.toString()}`;
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`Failed to fetch paths: ${response.statusText}`);
                }

                const data: DandiPathsResponse = await response.json();
                setResults(data.results);
                setTotalCount(data.count);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error occurred');
            } finally {
                setLoading(false);
            }
        },
        [dandisetId, dandiVersion]
    );

    useEffect(() => {
        loadPaths(currentPathPrefix);
        setSelectedNwbAssets(new Map());
    }, [currentPathPrefix, loadPaths]);

    // Build display items from results
    const displayItems = useMemo(() => {
        return results.map((result) => {
            const fullPath = result.path;
            // Extract the display name: strip the current prefix, fall back to last path segment
            let name = currentPathPrefix ? fullPath.slice(currentPathPrefix.length) : fullPath;
            if (!name) {
                // Fallback: use the last segment of the path
                const segments = fullPath.split('/').filter(Boolean);
                name = segments[segments.length - 1] || fullPath;
            }
            const isFolder = result.asset === null;

            return {
                name,
                fullPath,
                size: result.aggregate_size,
                fileCount: result.aggregate_files,
                isFolder,
                assetId: result.asset?.asset_id || null,
            };
        });
    }, [results, currentPathPrefix]);

    // Breadcrumbs
    const breadcrumbParts = useMemo(() => {
        const crumbs = [{ name: datasetName, path: '' }];

        if (currentPathPrefix) {
            const parts = currentPathPrefix.split('/').filter(Boolean);
            let buildPath = '';
            for (const part of parts) {
                buildPath += part + '/';
                crumbs.push({ name: part, path: buildPath });
            }
        }

        return crumbs;
    }, [currentPathPrefix, datasetName]);

    const navigateToFolder = (folderName: string) => {
        const newPrefix = currentPathPrefix + folderName + '/';
        setCurrentPathPrefix(newPrefix);
    };

    const navigateToPath = (path: string) => {
        setCurrentPathPrefix(path);
    };

    const navigateUp = () => {
        if (!currentPathPrefix) return;
        const parts = currentPathPrefix.slice(0, -1).split('/');
        parts.pop();
        const newPath = parts.length > 0 ? parts.join('/') + '/' : '';
        setCurrentPathPrefix(newPath);
    };

    // Sort and filter
    const sortedItems = useMemo(() => {
        const filtered = displayItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

        return [...filtered].sort((a, b) => {
            // Always put folders first
            if (a.isFolder && !b.isFolder) return -1;
            if (!a.isFolder && b.isFolder) return 1;

            let aVal: string | number;
            let bVal: string | number;

            switch (sortBy) {
                case 'size':
                    aVal = a.size;
                    bVal = b.size;
                    break;
                case 'files':
                    aVal = a.fileCount;
                    bVal = b.fileCount;
                    break;
                default:
                    aVal = a.name.toLowerCase();
                    bVal = b.name.toLowerCase();
            }

            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [displayItems, searchQuery, sortBy, sortOrder]);

    const toggleNwbSelection = (assetId: string, name: string) => {
        setSelectedNwbAssets((prev) => {
            const next = new Map(prev);
            if (next.has(assetId)) next.delete(assetId);
            else next.set(assetId, name);
            return next;
        });
    };

    const visualizeSelected = () => {
        const tabs = Array.from(selectedNwbAssets.entries()).map(([assetId, name]) => ({ assetId, name }));
        if (tabs.length === 0) return;
        setViewerTabs(tabs);
        setActiveViewerAssetId(tabs[0].assetId);
    };

    const openViewer = (assetId: string, name: string) => {
        setViewerTabs((prev) => (prev.some((t) => t.assetId === assetId) ? prev : [...prev, { assetId, name }]));
        setActiveViewerAssetId(assetId);
    };

    const closeViewerTab = (assetId: string) => {
        setViewerTabs((prev) => {
            const next = prev.filter((t) => t.assetId !== assetId);
            if (activeViewerAssetId === assetId) {
                setActiveViewerAssetId(next.length > 0 ? next[0].assetId : null);
            }
            return next;
        });
    };

    const closeViewer = () => {
        setViewerTabs([]);
        setActiveViewerAssetId(null);
        setSelectedNwbAssets(new Map());
    };

    const handleSort = (column: 'name' | 'size' | 'files') => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc');
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (!bytes) return '-';
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', p: 2 }}>
            {/* Header */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <AlertTitle>
                    <Dataset sx={{ mr: 1, verticalAlign: 'middle' }} />
                    DANDI Dataset Browser
                </AlertTitle>
                <Typography variant="body2">
                    Browsing dataset: <strong>{datasetName}</strong> (DANDI:{dandisetId}, version {dandiVersion})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {totalCount} items in current directory
                </Typography>
            </Alert>

            {/* Navigation breadcrumbs */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                <Button
                    size="small"
                    onClick={navigateUp}
                    disabled={!currentPathPrefix}
                    startIcon={<ArrowUpward />}
                    variant="outlined"
                >
                    Up
                </Button>

                <Breadcrumbs separator="/" sx={{ flexGrow: 1, minWidth: 0, overflow: 'hidden' }}>
                    {breadcrumbParts.map((part, index) => (
                        <Button
                            key={index}
                            size="small"
                            variant={index === breadcrumbParts.length - 1 ? 'contained' : 'text'}
                            onClick={() => navigateToPath(part.path)}
                            startIcon={index === 0 ? <Home /> : <Folder />}
                        >
                            {part.name}
                        </Button>
                    ))}
                </Breadcrumbs>
            </Box>

            {/* Search filter */}
            <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                <Input
                    placeholder="Search files and folders..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{ flex: 1, minWidth: 0 }}
                />
                {selectedNwbAssets.size > 0 && (
                    <Button
                        variant="contained"
                        size="small"
                        startIcon={<Visibility />}
                        onClick={visualizeSelected}
                        sx={{ whiteSpace: 'nowrap' }}
                    >
                        Visualize {selectedNwbAssets.size} NWB file{selectedNwbAssets.size > 1 ? 's' : ''}
                    </Button>
                )}
            </Box>

            {/* Files table */}
            <TableContainer component={Paper} sx={{ flexGrow: 1, overflow: 'auto' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ width: '40px' }} padding="checkbox" />
                            <TableCell sx={{ width: '40px' }}></TableCell>
                            <TableCell>
                                <Button
                                    size="small"
                                    onClick={() => handleSort('name')}
                                    endIcon={
                                        sortBy === 'name' ? (
                                            sortOrder === 'asc' ? (
                                                <ArrowUpward />
                                            ) : (
                                                <ArrowDownward />
                                            )
                                        ) : null
                                    }
                                >
                                    Name
                                </Button>
                            </TableCell>
                            <TableCell align="right">
                                <Button
                                    size="small"
                                    onClick={() => handleSort('size')}
                                    endIcon={
                                        sortBy === 'size' ? (
                                            sortOrder === 'asc' ? (
                                                <ArrowUpward />
                                            ) : (
                                                <ArrowDownward />
                                            )
                                        ) : null
                                    }
                                >
                                    Size
                                </Button>
                            </TableCell>
                            <TableCell align="right">
                                <Button
                                    size="small"
                                    onClick={() => handleSort('files')}
                                    endIcon={
                                        sortBy === 'files' ? (
                                            sortOrder === 'asc' ? (
                                                <ArrowUpward />
                                            ) : (
                                                <ArrowDownward />
                                            )
                                        ) : null
                                    }
                                >
                                    Files
                                </Button>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 10 }).map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell padding="checkbox" />
                                    <TableCell>
                                        <Skeleton variant="circular" width={24} height={24} />
                                    </TableCell>
                                    <TableCell>
                                        <Skeleton variant="text" width="60%" />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Skeleton variant="text" width="80px" />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Skeleton variant="text" width="60px" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    <Typography color="error">Error loading paths: {error}</Typography>
                                </TableCell>
                            </TableRow>
                        ) : sortedItems.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    <Typography color="text.secondary">
                                        {searchQuery ? 'No matching items found' : 'No items in this directory'}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedItems.map((item) => (
                                <TableRow
                                    key={item.fullPath}
                                    hover
                                    onClick={() => {
                                        if (item.isFolder) {
                                            navigateToFolder(item.name);
                                        }
                                    }}
                                    sx={{
                                        cursor: item.isFolder ? 'pointer' : 'default',
                                    }}
                                >
                                    <TableCell padding="checkbox">
                                        {!item.isFolder && item.assetId && isNwbFile(item.name) && (
                                            <Checkbox
                                                size="small"
                                                checked={selectedNwbAssets.has(item.assetId)}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={() => toggleNwbSelection(item.assetId!, item.name)}
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {item.isFolder ? (
                                            <Folder color="primary" />
                                        ) : (
                                            <InsertDriveFile color="action" />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Typography
                                            sx={{
                                                fontWeight: item.isFolder ? 600 : 400,
                                                color: item.isFolder ? 'primary.main' : 'text.primary',
                                            }}
                                        >
                                            {item.name}
                                        </Typography>
                                        {item.assetId && (
                                            <Link
                                                href={`https://api.dandiarchive.org/api/assets/${item.assetId}/download/`}
                                                download={item.name}
                                                variant="caption"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                Download
                                            </Link>
                                        )}
                                        {item.assetId && isNwbFile(item.name) && (
                                            <>
                                                {' '}
                                                <Link
                                                    component="button"
                                                    variant="caption"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openViewer(item.assetId!, item.name);
                                                    }}
                                                    sx={{ ml: 1 }}
                                                >
                                                    <Visibility
                                                        sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }}
                                                    />
                                                    Visualize
                                                </Link>
                                            </>
                                        )}
                                    </TableCell>
                                    <TableCell align="right">{formatFileSize(item.size)}</TableCell>
                                    <TableCell align="right">
                                        {item.isFolder ? `${item.fileCount} files` : '-'}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Neurosift NWB Viewer Modal */}
            <Dialog
                open={viewerTabs.length > 0}
                onClose={(_event, reason) => {
                    if (reason === 'backdropClick') return;
                    closeViewer();
                }}
                maxWidth={false}
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            width: '95vw',
                            height: '90vh',
                            maxWidth: '95vw',
                            maxHeight: '90vh',
                            display: 'flex',
                            flexDirection: 'column',
                        },
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1,
                        px: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Visibility fontSize="small" />
                        <Typography variant="subtitle1" noWrap>
                            NWB Viewer
                        </Typography>
                    </Box>
                    <IconButton size="small" onClick={closeViewer} aria-label="Close viewer">
                        <Close fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, flex: 1, overflow: 'hidden', display: 'flex' }}>
                    {/* Left pane — file list */}
                    <Box
                        sx={{
                            width: 240,
                            minWidth: 240,
                            borderRight: 1,
                            borderColor: 'divider',
                            overflowY: 'auto',
                            bgcolor: 'background.default',
                        }}
                    >
                        {viewerTabs.map((tab) => {
                            const isActive = tab.assetId === activeViewerAssetId;
                            return (
                                <Box
                                    key={tab.assetId}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        px: 1.5,
                                        py: 1,
                                        cursor: 'pointer',
                                        bgcolor: isActive ? 'action.selected' : 'transparent',
                                        '&:hover': { bgcolor: isActive ? 'action.selected' : 'action.hover' },
                                        borderLeft: 3,
                                        borderColor: isActive ? 'primary.main' : 'transparent',
                                    }}
                                    onClick={() => setActiveViewerAssetId(tab.assetId)}
                                >
                                    <InsertDriveFile sx={{ fontSize: 16, flexShrink: 0, mr: 1 }} />
                                    <Typography
                                        variant="body2"
                                        noWrap
                                        sx={{ flex: 1, fontWeight: isActive ? 600 : 400 }}
                                        title={tab.name}
                                    >
                                        {tab.name}
                                    </Typography>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            closeViewerTab(tab.assetId);
                                        }}
                                        sx={{ ml: 0.5, p: 0.25 }}
                                        aria-label={`Close ${tab.name}`}
                                    >
                                        <Close sx={{ fontSize: 14 }} />
                                    </IconButton>
                                </Box>
                            );
                        })}
                    </Box>
                    {/* Right pane — iframes (all mounted, only active visible) */}
                    <Box sx={{ flex: 1, position: 'relative' }}>
                        {viewerTabs.map((tab) => (
                            <iframe
                                key={tab.assetId}
                                src={neurosiftUrl(tab.assetId)}
                                title={`Neurosift — ${tab.name}`}
                                style={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    border: 'none',
                                    visibility: tab.assetId === activeViewerAssetId ? 'visible' : 'hidden',
                                    zIndex: tab.assetId === activeViewerAssetId ? 1 : 0,
                                }}
                                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                            />
                        ))}
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
}

export default DandiDatasetBrowser;
