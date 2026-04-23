import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    LinearProgress,
    Snackbar,
    Typography,
    TextField,
    InputAdornment,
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
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { ArrowDown, Download, Eye, File, Filter, Folder, Search, Home } from 'lucide-react';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { isNiftiFile, isZarrFile as isZarrFileName } from '@/utils/neuroglancer.utils';
import NeuroglancerViewer from '@/features/ProjectDataS3/components/NeuroglancerViewer';
import { getFilenameFromContentDisposition, saveBlob } from '@/features/ProjectDataS3/helpers/s3.helpers';
import axiosInstance from '@/axios.config';
import TextPreviewDialog, { isTextPreviewableFile } from '@/components/TextPreviewDialog';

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

type ViewerType = 'neurosift' | 'neuroglancer';

interface ViewerTab {
    assetId: string;
    name: string;
    viewerType: ViewerType;
    viewerUrl: string;
}

interface DisplayItem {
    name: string;
    fullPath: string;
    size: number;
    fileCount: number;
    isFolder: boolean;
    assetId: string | null;
}

interface DownloadEntry {
    assetId: string;
    name: string;
    fullPath: string;
    size: number;
}

function isNwbFile(name: string) {
    return name.toLowerCase().endsWith('.nwb');
}

function getFileExtension(name: string): string {
    const lower = name.toLowerCase();
    if (lower.endsWith('.nii.gz')) return 'nii.gz';
    const parts = name.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
}

function isVisualizableFile(name: string) {
    return isNwbFile(name) || isNiftiFile(name) || isZarrFileName(name);
}

function isDownloadableFile(name: string) {
    return !isZarrFileName(name);
}

function getViewerType(name: string): ViewerType | null {
    if (isNwbFile(name)) return 'neurosift';
    if (isNiftiFile(name) || isZarrFileName(name)) return 'neuroglancer';
    return null;
}

function getViewerLabel(type: ViewerType): string {
    switch (type) {
        case 'neurosift':
            return 'Neurosift';
        case 'neuroglancer':
            return 'Neuroglancer';
    }
}

function neurosiftUrl(assetId: string) {
    const downloadUrl = `https://api.dandiarchive.org/api/assets/${assetId}/download/`;
    return `${NEUROSIFT_BASE}/?p=/nwb&url=${encodeURIComponent(downloadUrl)}`;
}

function DandiDatasetBrowser({ dandisetId, dandiVersion, datasetName }: DandiDatasetBrowserProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [currentPathPrefix, setCurrentPathPrefix] = useState('');
    const [results, setResults] = useState<DandiPathResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'size' | 'modified'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [totalCount, setTotalCount] = useState(0);
    const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
    const [viewerTabs, setViewerTabs] = useState<ViewerTab[]>([]);
    const [activeViewerAssetId, setActiveViewerAssetId] = useState<string | null>(null);
    const [textPreviewItem, setTextPreviewItem] = useState<{ item: DisplayItem; sourceUrl: string } | null>(null);
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState<{
        type: 'single' | 'multiple';
        progress?: number;
        total?: number;
        percentageComplete?: number;
    }>();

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
        setSelectedPaths(new Set());
    }, [currentPathPrefix, loadPaths]);

    // Build display items from results
    const displayItems = useMemo<DisplayItem[]>(() => {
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

    const selectedItems = useMemo(
        () => displayItems.filter((item) => selectedPaths.has(item.fullPath)),
        [displayItems, selectedPaths]
    );

    const selectedDownloadableCount = useMemo(() => {
        return selectedItems.filter((item) => {
            if (item.isFolder) return true;
            return !!item.assetId && isDownloadableFile(item.name);
        }).length;
    }, [selectedItems]);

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

    // Sort and filter
    const sortedItems = useMemo(() => {
        let filtered = displayItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

        if (typeFilter) {
            filtered = filtered.filter((item) => {
                if (item.isFolder) return true;
                const ext = getFileExtension(item.name);
                return ext.toLowerCase().includes(typeFilter.toLowerCase());
            });
        }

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
                default:
                    aVal = a.name.toLowerCase();
                    bVal = b.name.toLowerCase();
            }

            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [displayItems, searchQuery, typeFilter, sortBy, sortOrder]);

    const toggleItemSelection = (fullPath: string) => {
        setSelectedPaths((prev) => {
            const next = new Set(prev);
            if (next.has(fullPath)) next.delete(fullPath);
            else next.add(fullPath);
            return next;
        });
    };

    const visualizeSelected = async () => {
        const entries = selectedItems
            .filter((item) => !item.isFolder && item.assetId && isVisualizableFile(item.name))
            .map((item) => [item.assetId as string, item.name] as const);
        if (entries.length === 0) return;
        const tabs: ViewerTab[] = [];
        for (const [assetId, name] of entries) {
            const tab = await buildViewerTab(assetId, name);
            if (tab) tabs.push(tab);
        }
        if (tabs.length === 0) return;
        setViewerTabs(tabs);
        setActiveViewerAssetId(tabs[0].assetId);
    };

    const downloadAsset = useCallback(
        async (assetId: string, filename: string, totalSize?: number) => {
            setDownloadProgress(undefined);
            setOpenSnackbar(true);

            try {
                const response = await axiosInstance.get(
                    `https://api.dandiarchive.org/api/assets/${assetId}/download/`,
                    {
                        responseType: 'blob',
                        onDownloadProgress: (progressEvent) => {
                            const current = progressEvent.loaded;
                            const total = totalSize || progressEvent.total || undefined;
                            const percentageComplete = total ? Math.round((100 * current) / total) : undefined;
                            setDownloadProgress({
                                type: 'single',
                                progress: current,
                                total,
                                percentageComplete,
                            });
                        },
                    }
                );

                const contentType = response.headers?.['content-type'] ?? response.headers?.['Content-Type'];
                const cd = response.headers?.['content-disposition'] ?? response.headers?.['Content-Disposition'];
                const outputFilename = getFilenameFromContentDisposition(cd) ?? filename;
                const blob = new Blob([response.data], { type: contentType || 'application/octet-stream' });
                saveBlob(blob, outputFilename);
                enqueueSnackbar('Download complete', { variant: 'success' });
            } catch {
                enqueueSnackbar('Error downloading file', { variant: 'error' });
                throw new Error('download failed');
            } finally {
                setOpenSnackbar(false);
                setDownloadProgress(undefined);
            }
        },
        [enqueueSnackbar]
    );

    const downloadEntriesIndividually = useCallback(
        async (entries: Iterable<DownloadEntry>) => {
            for (const entry of entries) {
                // eslint-disable-next-line no-await-in-loop
                await downloadAsset(entry.assetId, entry.name, entry.size);
                // Small pacing helps browsers accept multiple download starts.
                // eslint-disable-next-line no-await-in-loop
                await new Promise((resolve) => setTimeout(resolve, 120));
            }
        },
        [downloadAsset]
    );

    const fetchFolderAssets = useCallback(
        async (folderPath: string): Promise<DownloadEntry[]> => {
            const items: DownloadEntry[] = [];
            const normalizedPrefix = folderPath.endsWith('/') ? folderPath : `${folderPath}/`;
            let nextUrl = `https://api.dandiarchive.org/api/dandisets/${dandisetId}/versions/${dandiVersion}/assets/paths/?${new URLSearchParams(
                {
                    page_size: '1000',
                    path_prefix: normalizedPrefix,
                }
            ).toString()}`;

            while (nextUrl) {
                const response = await fetch(nextUrl);
                if (!response.ok) break;
                const data: DandiPathsResponse = await response.json();

                for (const result of data.results) {
                    if (!result.asset?.asset_id) continue;
                    const segments = result.path.split('/').filter(Boolean);
                    const name = segments[segments.length - 1] || result.path;
                    if (!isDownloadableFile(name)) continue;
                    items.push({
                        assetId: result.asset.asset_id,
                        name,
                        fullPath: result.path,
                        size: result.aggregate_size,
                    });
                }

                nextUrl = data.next || '';
            }

            return items;
        },
        [dandisetId, dandiVersion]
    );

    const downloadSelectedViaWarehouse = useCallback(async () => {
        const items = selectedItems
            .filter((item) => item.isFolder || isDownloadableFile(item.name))
            .map((item) => ({
                path: item.fullPath,
                isFolder: item.isFolder,
                assetId: item.isFolder ? undefined : item.assetId,
                name: item.name,
                size: item.size,
            }));

        if (items.length === 0) return false;

        setDownloadProgress(undefined);
        setOpenSnackbar(true);

        const response = await axiosInstance.post(
            `${import.meta.env.VITE_WAREHOUSE_API_URL}files/dandi/${dandisetId}/${dandiVersion}/download-multiple`,
            { items },
            {
                responseType: 'blob',
                onDownloadProgress: (progressEvent) => {
                    const current = progressEvent.loaded;
                    const total = progressEvent.total || undefined;
                    const percentageComplete = total ? Math.round((100 * current) / total) : undefined;
                    setDownloadProgress({
                        type: 'multiple',
                        progress: current,
                        total,
                        percentageComplete,
                    });
                },
            }
        );

        const contentType = response.headers?.['content-type'] ?? response.headers?.['Content-Type'];
        const cd = response.headers?.['content-disposition'] ?? response.headers?.['Content-Disposition'];
        const filename = getFilenameFromContentDisposition(cd) ?? `selected_items_${Date.now()}.tar`;
        const blob = new Blob([response.data], { type: contentType || 'application/x-tar' });
        saveBlob(blob, filename);
        setOpenSnackbar(false);
        setDownloadProgress(undefined);
        return true;
    }, [dandisetId, dandiVersion, selectedItems]);

    const handleDownloadItem = useCallback(
        async (item: DisplayItem) => {
            if (!item.assetId || item.isFolder || !isDownloadableFile(item.name)) return;
            await downloadAsset(item.assetId, item.name, item.size);
        },
        [downloadAsset]
    );

    const downloadSelected = useCallback(async () => {
        if (selectedItems.length === 0) return;

        const fileEntries: DownloadEntry[] = [];
        for (const item of selectedItems) {
            if (!item.isFolder && item.assetId) {
                if (!isDownloadableFile(item.name)) continue;
                fileEntries.push({
                    assetId: item.assetId,
                    name: item.name,
                    fullPath: item.fullPath,
                    size: item.size,
                });
                continue;
            }

            if (item.isFolder) {
                const folderFiles = await fetchFolderAssets(item.fullPath);
                fileEntries.push(...folderFiles);
            }
        }

        const uniqueByAsset = new Map(fileEntries.map((entry) => [entry.assetId, entry]));
        if (uniqueByAsset.size === 0) return;

        // Keep native browser behavior for a single file.
        if (uniqueByAsset.size === 1) {
            const onlyEntry = Array.from(uniqueByAsset.values())[0];
            await downloadAsset(onlyEntry.assetId, onlyEntry.name, onlyEntry.size);
            return;
        }

        try {
            const started = await downloadSelectedViaWarehouse();
            if (started) {
                enqueueSnackbar('Download complete', { variant: 'success' });
                return;
            }
            enqueueSnackbar('No downloadable files selected.', { variant: 'warning' });
        } catch (err: unknown) {
            const status =
                typeof err === 'object' && err !== null && 'response' in err
                    ? (err as { response?: { status?: number } }).response?.status
                    : undefined;
            if (status === 404) {
                enqueueSnackbar('Bulk download is unavailable. Falling back to direct downloads.', {
                    variant: 'warning',
                });
            }
            enqueueSnackbar('Bulk download failed. Starting individual downloads.', { variant: 'warning' });
            await downloadEntriesIndividually(uniqueByAsset.values());
            enqueueSnackbar('Downloads started', { variant: 'success' });
        }
    }, [
        downloadAsset,
        downloadEntriesIndividually,
        downloadSelectedViaWarehouse,
        enqueueSnackbar,
        fetchFolderAssets,
        selectedItems,
    ]);

    const getDandiAssetContentUrl = useCallback(
        async (assetId: string) => {
            try {
                const response = await fetch(
                    `https://api.dandiarchive.org/api/dandisets/${dandisetId}/versions/${dandiVersion}/assets/${assetId}/`
                );
                if (!response.ok) return null;
                const details = await response.json();
                const contentUrls: string[] = details.contentUrl || [];
                return (
                    contentUrls.find((url: string) => url.includes('dandiarchive.s3.amazonaws.com/')) ||
                    contentUrls[0] ||
                    null
                );
            } catch {
                return null;
            }
        },
        [dandisetId, dandiVersion]
    );

    const buildViewerTab = async (assetId: string, name: string): Promise<ViewerTab | null> => {
        const viewerType = getViewerType(name);
        if (!viewerType) return null;

        if (viewerType === 'neurosift') {
            return { assetId, name, viewerType, viewerUrl: neurosiftUrl(assetId) };
        }

        const viewerUrl = await getDandiAssetContentUrl(assetId);
        if (!viewerUrl) return null;
        return { assetId, name, viewerType, viewerUrl };
    };

    const openViewer = async (assetId: string, name: string) => {
        // If already open, just switch to it
        if (viewerTabs.some((t) => t.assetId === assetId)) {
            setActiveViewerAssetId(assetId);
            return;
        }
        const tab = await buildViewerTab(assetId, name);
        if (!tab) return;
        setViewerTabs((prev) => [...prev, tab]);
        setActiveViewerAssetId(assetId);
    };

    const openTextPreview = async (item: DisplayItem) => {
        if (!item.assetId) return;

        const sourceUrl = await getDandiAssetContentUrl(item.assetId);
        if (!sourceUrl) {
            enqueueSnackbar('Unable to load text preview.', { variant: 'error' });
            return;
        }

        setTextPreviewItem({ item, sourceUrl });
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
        setSelectedPaths(new Set());
    };

    const handleSort = (column: 'name' | 'size' | 'modified') => {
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

    const progressTitle = 'Downloading';
    const hasDeterminateProgress = typeof downloadProgress?.percentageComplete === 'number';
    const progressDetail = downloadProgress?.total
        ? `${prettyBytes(downloadProgress?.progress || 0)} / ${prettyBytes(downloadProgress.total)}`
        : `${prettyBytes(downloadProgress?.progress || 0)} received`;

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                bgcolor: 'background.paper',
                mt: 2,
            }}
        >
            <Snackbar
                open={openSnackbar}
                onClose={(_, reason) => {
                    if (reason === 'clickaway') return;
                    setOpenSnackbar(false);
                }}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Card
                    sx={{
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: 4,
                    }}
                >
                    <CardContent sx={{ padding: '0.75rem 1rem !important', minWidth: 320, maxWidth: 320 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                            {progressTitle}
                        </Typography>
                        <LinearProgress
                            variant={hasDeterminateProgress ? 'determinate' : 'indeterminate'}
                            value={hasDeterminateProgress ? downloadProgress?.percentageComplete : undefined}
                            sx={{
                                height: 8,
                                borderRadius: 999,
                                mb: 0.75,
                                bgcolor: 'action.hover',
                                '& .MuiLinearProgress-bar': {
                                    borderRadius: 999,
                                },
                            }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                                {progressDetail}
                            </Typography>
                            {hasDeterminateProgress && (
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                    {downloadProgress?.percentageComplete}%
                                </Typography>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </Snackbar>

            {/* Header */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <AlertTitle>DANDI Dataset Browser</AlertTitle>
                <Typography variant="body2">
                    Browsing dataset: <strong>{datasetName}</strong> (DANDI:{dandisetId}, version {dandiVersion})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {totalCount} items in current directory
                </Typography>
            </Alert>

            {/* Filter controls */}
            <Paper sx={{ mb: 2, p: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        label="Filter by name"
                        placeholder="Search files and folders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        size="small"
                        fullWidth
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={16} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                    <TextField
                        label="Filter by extension"
                        placeholder="e.g. nwb, nii, zarr..."
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        size="small"
                        fullWidth
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Filter size={16} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </Box>
            </Paper>

            {/* Selection actions */}
            {selectedPaths.size > 0 && (
                <Box sx={{ mb: 1 }}>
                    <Button
                        onClick={() => setSelectedPaths(new Set())}
                        disableElevation
                        size="small"
                        variant="contained"
                        color="error"
                        sx={{ mr: 1 }}
                    >
                        Unselect all
                    </Button>
                    <Button
                        disableElevation
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<Download size={16} />}
                        onClick={downloadSelected}
                        disabled={selectedDownloadableCount === 0}
                    >
                        Download {selectedDownloadableCount} item{selectedDownloadableCount !== 1 ? 's' : ''}
                    </Button>
                    <Button
                        disableElevation
                        size="small"
                        variant="outlined"
                        color="primary"
                        sx={{ ml: 1 }}
                        startIcon={<Eye size={16} />}
                        onClick={visualizeSelected}
                    >
                        Visualize Selected
                    </Button>
                </Box>
            )}

            {selectedPaths.size > 0 && selectedDownloadableCount < selectedPaths.size && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                    Some selected zarr assets cannot be downloaded from DANDI API. They can still be visualized.
                </Alert>
            )}

            {/* Breadcrumbs */}
            <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                {breadcrumbParts.map((part, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {index > 0 && (
                            <Typography variant="body2" color="text.secondary">
                                /
                            </Typography>
                        )}
                        <Typography
                            variant="body2"
                            sx={{
                                cursor: 'pointer',
                                color: index === breadcrumbParts.length - 1 ? 'text.primary' : 'primary.main',
                                fontWeight: index === breadcrumbParts.length - 1 ? 600 : 400,
                                '&:hover': { textDecoration: 'underline' },
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                            }}
                            onClick={() => navigateToPath(part.path)}
                        >
                            {index === 0 && <Home size={14} />}
                            {part.name}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {/* File table */}
            <Box sx={{ overflow: 'auto', flexGrow: 1, minHeight: 0 }}>
                <TableContainer sx={{ maxHeight: 'calc(100vh - 350px)', overflow: 'auto' }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ width: 40 }}></TableCell>
                                <TableCell sx={{ width: '35%' }}>
                                    Name
                                    <IconButton sx={{ ml: '4px' }} size="small" onClick={() => handleSort('name')}>
                                        <ArrowDown
                                            size={18}
                                            color={
                                                sortBy !== 'name'
                                                    ? 'var(--mui-palette-secondary-dark)'
                                                    : 'var(--mui-palette-primary-main)'
                                            }
                                            style={{
                                                transform: `rotate(${sortBy === 'name' && sortOrder === 'desc' ? 180 : 0}deg)`,
                                                transition: 'transform 0.2s ease',
                                            }}
                                        />
                                    </IconButton>
                                </TableCell>
                                <TableCell sx={{ width: 100, textAlign: 'center' }}>Type</TableCell>
                                <TableCell sx={{ width: 120, textAlign: 'right' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        Size
                                        <IconButton sx={{ ml: '4px' }} size="small" onClick={() => handleSort('size')}>
                                            <ArrowDown
                                                size={18}
                                                color={
                                                    sortBy !== 'size'
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${sortBy === 'size' && sortOrder === 'desc' ? 180 : 0}deg)`,
                                                    transition: 'transform 0.2s ease',
                                                }}
                                            />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell
                                    sx={{
                                        width: 120,
                                        textAlign: 'right',
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                        Modified
                                        <IconButton
                                            sx={{ ml: '4px' }}
                                            size="small"
                                            onClick={() => handleSort('modified')}
                                        >
                                            <ArrowDown
                                                size={18}
                                                color={
                                                    sortBy !== 'modified'
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${sortBy === 'modified' && sortOrder === 'desc' ? 180 : 0}deg)`,
                                                    transition: 'transform 0.2s ease',
                                                }}
                                            />
                                        </IconButton>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 10 }).map((_, index) => (
                                    <TableRow key={index}>
                                        <TableCell />
                                        <TableCell>
                                            <Skeleton variant="text" width="60%" />
                                        </TableCell>
                                        <TableCell>
                                            <Skeleton variant="text" width="40px" />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Skeleton variant="text" width="80px" />
                                        </TableCell>
                                        <TableCell align="right">
                                            <Skeleton variant="text" width="60px" />
                                        </TableCell>
                                        <TableCell />
                                    </TableRow>
                                ))
                            ) : error ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <Typography color="error">Error loading paths: {error}</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : sortedItems.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        <Typography color="text.secondary">
                                            {searchQuery || typeFilter
                                                ? 'No matching items found'
                                                : 'No items in this directory'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sortedItems.map((item) => (
                                    <TableRow key={item.fullPath} hover>
                                        <TableCell>
                                            <Checkbox
                                                checked={selectedPaths.has(item.fullPath)}
                                                onChange={() => toggleItemSelection(item.fullPath)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {item.isFolder ? (
                                                    <Folder
                                                        size={16}
                                                        style={{ fill: 'var(--mui-palette-primary-main)' }}
                                                    />
                                                ) : (
                                                    <File
                                                        size={16}
                                                        style={{ color: 'var(--mui-palette-primary-main)' }}
                                                    />
                                                )}
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        cursor: item.isFolder ? 'pointer' : 'default',
                                                        color: item.isFolder ? 'primary.main' : 'text.primary',
                                                        '&:hover': item.isFolder ? { textDecoration: 'underline' } : {},
                                                        textTransform: 'none',
                                                    }}
                                                    onClick={() => {
                                                        if (item.isFolder) navigateToFolder(item.name);
                                                    }}
                                                >
                                                    {item.name}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: 'center' }}>
                                            {!item.isFolder && (
                                                <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>
                                                    {getFileExtension(item.name)}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}>
                                            <Typography variant="body2">{formatFileSize(item.size)}</Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}>
                                            <Typography variant="body2">-</Typography>
                                        </TableCell>
                                        <TableCell sx={{ textAlign: 'right' }}>
                                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                                {item.assetId &&
                                                    (isVisualizableFile(item.name) ||
                                                        isTextPreviewableFile(item.name)) && (
                                                        <IconButton
                                                            onClick={() => {
                                                                if (isTextPreviewableFile(item.name)) {
                                                                    openTextPreview(item).catch(() => undefined);
                                                                    return;
                                                                }

                                                                openViewer(item.assetId!, item.name).catch(
                                                                    () => undefined
                                                                );
                                                            }}
                                                            size="small"
                                                            title={
                                                                isTextPreviewableFile(item.name)
                                                                    ? 'Preview'
                                                                    : 'Visualize'
                                                            }
                                                        >
                                                            <Eye size={16} />
                                                        </IconButton>
                                                    )}
                                                {item.assetId && isDownloadableFile(item.name) && (
                                                    <IconButton
                                                        onClick={() => {
                                                            handleDownloadItem(item).catch(() => undefined);
                                                        }}
                                                        title="Download"
                                                        size="small"
                                                    >
                                                        <Download size={16} />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* Asset Viewer Modal */}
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
                        <Eye size={18} />
                        <Typography variant="subtitle1" noWrap>
                            Asset Viewer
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
                                        '&:hover': {
                                            bgcolor: isActive ? 'action.selected' : 'action.hover',
                                        },
                                        borderLeft: 3,
                                        borderColor: isActive ? 'primary.main' : 'transparent',
                                    }}
                                    onClick={() => setActiveViewerAssetId(tab.assetId)}
                                >
                                    <File size={16} style={{ flexShrink: 0, marginRight: 8 }} />
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography
                                            variant="body2"
                                            noWrap
                                            sx={{ fontWeight: isActive ? 600 : 400 }}
                                            title={tab.name}
                                        >
                                            {tab.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {getViewerLabel(tab.viewerType)}
                                        </Typography>
                                    </Box>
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
                    {/* Right pane — viewers (all mounted, only active visible) */}
                    <Box sx={{ flex: 1, position: 'relative' }}>
                        {viewerTabs.map((tab) => (
                            <Box
                                key={tab.assetId}
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    visibility: tab.assetId === activeViewerAssetId ? 'visible' : 'hidden',
                                    zIndex: tab.assetId === activeViewerAssetId ? 1 : 0,
                                }}
                            >
                                {tab.viewerType === 'neurosift' ? (
                                    <iframe
                                        src={tab.viewerUrl}
                                        title={`Neurosift — ${tab.name}`}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            border: 'none',
                                        }}
                                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                                    />
                                ) : (
                                    <NeuroglancerViewer fileUrl={tab.viewerUrl} fileName={tab.name} />
                                )}
                            </Box>
                        ))}
                    </Box>
                </DialogContent>
            </Dialog>
            <TextPreviewDialog
                open={!!textPreviewItem}
                onClose={() => setTextPreviewItem(null)}
                fileName={textPreviewItem?.item.name ?? ''}
                sourceUrl={textPreviewItem?.sourceUrl ?? null}
                onDownload={
                    textPreviewItem
                        ? () => {
                              handleDownloadItem(textPreviewItem.item).catch(() => undefined);
                          }
                        : undefined
                }
            />
        </Box>
    );
}

export default DandiDatasetBrowser;
