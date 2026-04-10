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
} from '@mui/material';
import { Folder, InsertDriveFile, ArrowUpward, ArrowDownward, Home, Dataset } from '@mui/icons-material';

interface S3Object {
    key: string;
    size?: number;
    lastModified?: Date;
    isFolder: boolean;
}

interface ExternalDatasetS3BrowserProps {
    rootPrefix: string;
    datasetType: 'bossdb' | 'dandi';
    datasetName: string;
}

function ExternalDatasetS3Browser({ rootPrefix, datasetType, datasetName }: ExternalDatasetS3BrowserProps) {
    // If rootPrefix is empty, start at bucket root
    const initialPath = rootPrefix || '';
    const [currentPath, setCurrentPath] = useState(initialPath);
    const [objects, setObjects] = useState<S3Object[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'size' | 'modified'>('name');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const bucketName = datasetType === 'bossdb' ? 'bossdb-open-data' : 'dandiarchive';

    const loadObjects = useCallback(
        async (path: string) => {
            setLoading(true);
            setError(null);

            try {
                const url = `https://${bucketName}.s3.amazonaws.com/?list-type=2&prefix=${encodeURIComponent(path)}&delimiter=/`;
                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`Failed to fetch objects: ${response.statusText}`);
                }

                const xmlText = await response.text();
                const parser = new DOMParser();
                const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

                const objectElements = xmlDoc.querySelectorAll('Contents');
                const prefixElements = xmlDoc.querySelectorAll('CommonPrefixes');

                const parsedObjects: S3Object[] = [];

                // Add folders (common prefixes)
                prefixElements.forEach((element) => {
                    const key = element.querySelector('Prefix')?.textContent || '';
                    if (key && key !== path) {
                        const folderName = key.slice(path.length).replace(/\/$/, '');
                        if (folderName) {
                            parsedObjects.push({
                                key: folderName,
                                isFolder: true,
                            });
                        }
                    }
                });

                // Add files (objects)
                objectElements.forEach((element) => {
                    const key = element.querySelector('Key')?.textContent || '';
                    const sizeText = element.querySelector('Size')?.textContent;
                    const lastModifiedText = element.querySelector('LastModified')?.textContent;

                    if (key && key !== path && !key.endsWith('/')) {
                        const fileName = key.slice(path.length);
                        if (fileName) {
                            parsedObjects.push({
                                key: fileName,
                                size: sizeText ? parseInt(sizeText, 10) : undefined,
                                lastModified: lastModifiedText ? new Date(lastModifiedText) : undefined,
                                isFolder: false,
                            });
                        }
                    }
                });

                setObjects(parsedObjects);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error occurred');
            } finally {
                setLoading(false);
            }
        },
        [bucketName]
    );

    useEffect(() => {
        loadObjects(currentPath);
    }, [currentPath, loadObjects]);

    // Get breadcrumb parts, but don't allow navigation above root prefix
    const breadcrumbParts = useMemo(() => {
        const effectiveRootPrefix = rootPrefix || '';

        if (currentPath === effectiveRootPrefix) {
            return [{ name: datasetName, path: effectiveRootPrefix }];
        }

        const relativePath = currentPath.slice(effectiveRootPrefix.length);
        const parts = relativePath.split('/').filter(Boolean);

        const breadcrumbs = [{ name: datasetName, path: effectiveRootPrefix }];
        let buildPath = effectiveRootPrefix;

        for (const part of parts) {
            buildPath += part + '/';
            breadcrumbs.push({ name: part, path: buildPath });
        }

        return breadcrumbs;
    }, [currentPath, rootPrefix, datasetName]);

    // Navigate to a folder
    const navigateToFolder = (folderName: string) => {
        const newPath = currentPath + folderName + '/';
        setCurrentPath(newPath);
    };

    // Navigate to a specific path (from breadcrumbs)
    const navigateToPath = (path: string) => {
        const effectiveRootPrefix = rootPrefix || '';
        // Ensure we can't navigate above the root prefix
        if (path.length >= effectiveRootPrefix.length && path.startsWith(effectiveRootPrefix)) {
            setCurrentPath(path);
        }
    };

    // Navigate up one level (but not above root prefix)
    const navigateUp = () => {
        const effectiveRootPrefix = rootPrefix || '';
        if (currentPath === effectiveRootPrefix) return;

        const pathParts = currentPath.slice(0, -1).split('/');
        pathParts.pop();
        const newPath = pathParts.length > 0 ? pathParts.join('/') + '/' : '';

        // Don't go above root prefix
        if (newPath.length >= effectiveRootPrefix.length) {
            setCurrentPath(newPath);
        }
    };

    // Sort objects
    const sortedObjects = useMemo(() => {
        const filtered = objects.filter((obj) => obj.key.toLowerCase().includes(searchQuery.toLowerCase()));

        return [...filtered].sort((a, b) => {
            let aVal: string | number;
            let bVal: string | number;

            switch (sortBy) {
                case 'size':
                    aVal = a.size || 0;
                    bVal = b.size || 0;
                    break;
                case 'modified':
                    aVal = a.lastModified?.getTime() || 0;
                    bVal = b.lastModified?.getTime() || 0;
                    break;
                default:
                    aVal = a.key.toLowerCase();
                    bVal = b.key.toLowerCase();
            }

            // Always put folders first
            if (a.isFolder && !b.isFolder) return -1;
            if (!a.isFolder && b.isFolder) return 1;

            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [objects, searchQuery, sortBy, sortOrder]);

    const handleSort = (column: 'name' | 'size' | 'modified') => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc');
        }
    };

    const formatFileSize = (bytes: number | undefined): string => {
        if (!bytes) return '-';
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Header with dataset info */}
            <Alert severity="info" sx={{ mb: 2 }}>
                <AlertTitle>
                    <Dataset sx={{ mr: 1, verticalAlign: 'middle' }} />
                    {datasetType === 'bossdb' ? 'BossDB' : 'DANDI'} Dataset Browser
                </AlertTitle>
                <Typography variant="body2">
                    Browsing dataset: <strong>{datasetName}</strong>
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {rootPrefix
                        ? "Navigation is restricted to this dataset's directory tree."
                        : 'Browse the bucket to find your dataset, then navigate within it.'}
                </Typography>
            </Alert>

            {/* Navigation breadcrumbs */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
                <Button
                    size="small"
                    onClick={navigateUp}
                    disabled={currentPath === (rootPrefix || '')}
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
                                    onClick={() => handleSort('modified')}
                                    endIcon={
                                        sortBy === 'modified' ? (
                                            sortOrder === 'asc' ? (
                                                <ArrowUpward />
                                            ) : (
                                                <ArrowDownward />
                                            )
                                        ) : null
                                    }
                                >
                                    Modified
                                </Button>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            // Loading skeleton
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
                                        <Skeleton variant="text" width="120px" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    <Typography color="error">Error loading files: {error}</Typography>
                                </TableCell>
                            </TableRow>
                        ) : sortedObjects.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    <Typography color="text.secondary">
                                        {searchQuery ? 'No matching files found' : 'No files in this directory'}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedObjects.map((obj) => (
                                <TableRow
                                    key={obj.key}
                                    hover
                                    onClick={() => {
                                        if (obj.isFolder) {
                                            navigateToFolder(obj.key);
                                        }
                                    }}
                                    sx={{
                                        cursor: obj.isFolder ? 'pointer' : 'default',
                                    }}
                                >
                                    <TableCell>
                                        {obj.isFolder ? <Folder color="primary" /> : <InsertDriveFile color="action" />}
                                    </TableCell>
                                    <TableCell>
                                        <Typography
                                            sx={{
                                                fontWeight: obj.isFolder ? 600 : 400,
                                                color: obj.isFolder ? 'primary.main' : 'text.primary',
                                            }}
                                        >
                                            {obj.key}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">{obj.isFolder ? '-' : formatFileSize(obj.size)}</TableCell>
                                    <TableCell align="right">
                                        {obj.lastModified
                                            ? obj.lastModified.toLocaleDateString() +
                                              ' ' +
                                              obj.lastModified.toLocaleTimeString()
                                            : '-'}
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

export default ExternalDatasetS3Browser;
