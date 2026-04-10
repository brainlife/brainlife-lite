import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box,
    Button,
    Breadcrumbs,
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
import { Folder, InsertDriveFile, ArrowUpward, ArrowDownward, Home, Dataset } from '@mui/icons-material';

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

function DandiDatasetBrowser({ dandisetId, dandiVersion, datasetName }: DandiDatasetBrowserProps) {
    const [currentPathPrefix, setCurrentPathPrefix] = useState('');
    const [results, setResults] = useState<DandiPathResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'size' | 'files'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [totalCount, setTotalCount] = useState(0);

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
        <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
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

                <Breadcrumbs separator="/" sx={{ flexGrow: 1 }}>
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
            <Box sx={{ mb: 2 }}>
                <Input
                    fullWidth
                    placeholder="Search files and folders..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </Box>

            {/* Files table */}
            <TableContainer component={Paper} sx={{ flexGrow: 1, overflow: 'auto' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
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
                                <TableCell colSpan={4} align="center">
                                    <Typography color="error">Error loading paths: {error}</Typography>
                                </TableCell>
                            </TableRow>
                        ) : sortedItems.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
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
        </Box>
    );
}

export default DandiDatasetBrowser;
