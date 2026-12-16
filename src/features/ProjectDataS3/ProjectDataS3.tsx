import Breadcrumbs, { IBreadcrumbItem } from '@/ui/Breadcrumbs';
import useGetS3Files from '@/domains/taskFile/useGetS3Files';
import { projectQueries } from '@/domains/project/projectQueries';
import {
    Box,
    Button,
    Card,
    CardContent,
    InputAdornment,
    LinearProgress,
    Paper,
    Snackbar,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { DatabaseZap, DownloadIcon, Filter, Search, XCircle } from 'lucide-react';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import FilesTableS3 from './components/FilesTableS3';
import MapS3DataToDatatypeDialog from './components/MapS3DataToDatatypeDialog';
import S3ProjectDataViewSwitch from '@/domains/project/S3ProjectDataViewSwitch';
import S3SelectionReferences from './components/S3SelectionReferences';
import { getFileExtension, getFilenameFromContentDisposition, getS3Url, saveBlob, type S3Item } from './s3.helpers';
import useDownloadMultipleFiles from '@/domains/taskFile/useDownloadMultipleFiles';
import useDownloadSingleFile from '@/domains/taskFile/useDownloadSingleFile';

function ProjectDataS3() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { enqueueSnackbar } = useSnackbar();
    const [continuationToken, setContinuationToken] = useState<string | null>(null);
    const { mutateAsync: getS3Files, isPending: getS3FilesIsPending } = useGetS3Files();
    const { mutateAsync: downloadMultipleFiles } = useDownloadMultipleFiles();

    const { mutateAsync: downloadFile, isPending: downloadSingleFileIsPending } = useDownloadSingleFile();

    const [s3Items, setS3Items] = useState<S3Item[]>([]);
    const [filteredS3Items, setFilteredS3Items] = useState<S3Item[]>([]);

    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [mapDialogOpen, setMapDialogOpen] = useState(false);
    const [mapDialogItems, setMapDialogItems] = useState<S3Item[]>([]);

    const [nameFilter, setNameFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [sortByModified, setSortByModified] = useState<'desc' | 'asc' | undefined>(undefined);
    const [sortBySize, setSortBySize] = useState<'desc' | 'asc' | undefined>(undefined);
    const [sortByName, setSortByName] = useState<'desc' | 'asc' | undefined>(undefined);

    const [searchParams, setSearchParams] = useSearchParams();

    const [downloadProgress, setDownloadProgress] = useState<{
        type: 'single' | 'multiple';
        progress?: number;
        total?: number;
        percentageComplete?: number;
    }>();
    const [breadcrumbItems, setBreadcrumbItems] = useState<IBreadcrumbItem[]>([]);

    const updateBreadcrumbs = useCallback(
        (prefix: string) => {
            if (!projectId) return;
            const segments = prefix.split('/').filter(Boolean);

            const breadcrumbItems = segments.reduce(
                (acc, segment) => [
                    ...acc,
                    {
                        name: segment,
                        path: `${acc.at(-1)?.path}${segment}/`,
                        onClick: () => {
                            setS3Items([]);
                            searchParams.set('path', `${acc.at(-1)?.path}${segment}/`);
                            setSearchParams(searchParams);
                        },
                    },
                ],
                [
                    {
                        name: project?.name,
                        path: '',
                        onClick: () => {
                            setS3Items([]);
                            searchParams.set('path', '');
                            setSearchParams(searchParams);
                        },
                    },
                ]
            );
            setBreadcrumbItems(breadcrumbItems);
        },
        [project?.name, projectId, searchParams, setSearchParams]
    );

    const fetchFiles = useCallback(
        async (projectId: string, prefix: string, continuationToken: string | null) => {
            try {
                const res = await getS3Files({
                    projectId: projectId,
                    prefix: prefix,
                    continuationToken: continuationToken,
                });
                const newItems: S3Item[] = [
                    ...res.folders.map((folder) => ({
                        name: folder.Name,
                        path: folder.Prefix,
                        type: 'folder' as const,
                        size: undefined,
                        selected: false,
                        modified: undefined,
                    })),
                    ...res.objects.map((obj) => ({
                        name: obj.Name,
                        path: obj.Key,
                        type: 'file' as const,
                        size: obj.Size,
                        selected: false,
                        modified: obj.LastModified,
                    })),
                ];
                setS3Items((prev) => {
                    if (continuationToken) {
                        return [...prev, ...newItems];
                    } else {
                        return newItems;
                    }
                });
                setContinuationToken(res.nextContinuationToken || null);
                updateBreadcrumbs(prefix);
            } catch (error) {
                enqueueSnackbar({
                    message: 'There was an error fetching the requested files',
                    variant: 'error',
                });
                console.error(error);
                console.error('Error loading files:', error);
                enqueueSnackbar('Error loading files', {
                    variant: 'error',
                    key: 'load-files-error',
                    preventDuplicate: true,
                });
            }
        },
        [enqueueSnackbar, getS3Files, updateBreadcrumbs]
    );

    // initial fetch
    useEffect(() => {
        if (!projectId) return;
        const path = searchParams.get('path');
        void fetchFiles(projectId, path ?? '', null);
    }, [fetchFiles, projectId, searchParams, updateBreadcrumbs]);

    // apply filters
    useEffect(() => {
        let filtered = [...s3Items];
        if (nameFilter) {
            filtered = filtered.filter((item) => item.name.toLowerCase().includes(nameFilter.toLowerCase()));
        }
        if (typeFilter) {
            filtered = filtered.filter((item) => {
                const extension = getFileExtension(item.name);
                return extension.includes(typeFilter.toLowerCase());
            });
        }

        if (sortByModified) {
            filtered.sort((a, b) => {
                if (!a.modified && !b.modified) return 0;
                if (!a.modified) return 1;
                if (!b.modified) return -1;

                if (sortByModified === 'desc') {
                    return new Date(b.modified).getTime() - new Date(a.modified).getTime();
                } else {
                    return new Date(a.modified).getTime() - new Date(b.modified).getTime();
                }
            });
        }

        if (sortBySize) {
            filtered.sort((a, b) => {
                if (!a.size && !b.size) return 0;
                if (!a.size) return 1;
                if (!b.size) return -1;

                if (sortBySize === 'desc') {
                    return (b.size || 0) - (a.size || 0);
                } else {
                    return (a.size || 0) - (b.size || 0);
                }
            });
        }

        if (sortByName) {
            filtered.sort((a, b) => {
                if (!a.name && !b.name) return 0;
                if (!a.name) return 1;
                if (!b.name) return -1;

                if (sortByName === 'desc') {
                    return b.name.localeCompare(a.name);
                } else {
                    return a.name.localeCompare(b.name);
                }
            });
        }

        setFilteredS3Items(filtered);
    }, [nameFilter, s3Items, sortByModified, sortByName, sortBySize, typeFilter]);

    const handleClick = (item: S3Item) => {
        if (item.type === 'folder') {
            setContinuationToken(null);
            setS3Items([]);

            searchParams.set('path', item.path);
            setSearchParams(searchParams);
        } else {
            void handleDownloadSingleFile(item);
        }
    };

    const handleDownloadSingleFile = async (file: S3Item) => {
        if (!projectId || downloadSingleFileIsPending) return;
        try {
            const total = file.size || 0;
            setDownloadProgress(undefined);
            setOpenSnackbar(true);

            const response = await downloadFile({
                projectId: projectId,
                filePath: file.path,
                onDownloadProgress: (progressEvent) => {
                    const current = progressEvent.loaded;
                    const progressTotal = total || progressEvent.total || undefined;
                    const percentageComplete = progressTotal ? Math.round(100 * (current / progressTotal)) : undefined;
                    setDownloadProgress({
                        type: 'single',
                        progress: current,
                        total: progressTotal,
                        percentageComplete: percentageComplete,
                    });
                },
            });

            setDownloadProgress(undefined);
            setOpenSnackbar(false);
            enqueueSnackbar('Download complete', { variant: 'success' });

            const contentType = response.headers?.['content-type'] || response.headers?.['Content-Type'];
            const cd = response.headers?.['content-disposition'] || response.headers?.['Content-Disposition'];
            const filename = getFilenameFromContentDisposition(cd) || file.name;

            const blob = new Blob([response.data], {
                type: typeof contentType === 'string' && contentType ? contentType : 'application/octet-stream',
            });
            saveBlob(blob, filename);
        } catch (error) {
            console.error('Error downloading file:', error);
            enqueueSnackbar('Error downloading file', { variant: 'error' });
            setOpenSnackbar(false);
            setDownloadProgress(undefined);
        }
    };

    const downloadMultipleItems = async (items: S3Item[]) => {
        if (!projectId) return;

        try {
            setDownloadProgress(undefined);
            setOpenSnackbar(true);

            // const total = await getDownloadMultipleTotal({
            //     projectId: projectId,
            //     currentPrefix: searchParams.get('path') ?? '',
            //     items,
            // });

            const response = await downloadMultipleFiles({
                projectId,
                currentPrefix: searchParams.get('path') ?? '',
                items,
                onDownloadProgressCallback: (progressEvent) => {
                    const current = progressEvent.loaded;
                    const progressTotal = progressEvent.total || undefined;
                    const percentageComplete = progressTotal ? Math.round(100 * (current / progressTotal)) : undefined;
                    setDownloadProgress({
                        type: 'multiple',
                        progress: current,
                        total: progressTotal,
                        percentageComplete: percentageComplete,
                    });
                },
            });

            setDownloadProgress(undefined);
            setOpenSnackbar(false);
            enqueueSnackbar('Download complete', { variant: 'success' });

            const contentType = response.headers?.['content-type'] ?? response.headers?.['Content-Type'];
            const cd = response.headers?.['content-disposition'] ?? response.headers?.['Content-Disposition'];
            const filename = getFilenameFromContentDisposition(cd) ?? `selected_items_${Date.now()}.tar`;

            const blob = new Blob([response.data], {
                type: typeof contentType === 'string' && contentType ? contentType : 'application/x-tar',
            });
            saveBlob(blob, filename);
        } catch (error) {
            console.error('Error downloading multiple items:', error);
            enqueueSnackbar('Error downloading', { variant: 'error' });
            setOpenSnackbar(false);
            setDownloadProgress(undefined);
        }
    };

    const downloadSelected = async () => {
        if (selectedItems.length === 0) return;

        if (selectedItems.length === 1 && selectedItems[0].type === 'file') {
            await handleDownloadSingleFile(selectedItems[0]);
        } else {
            await downloadMultipleItems(selectedItems);
        }
    };

    const handleClickDownload = (item: S3Item) => {
        if (item.type === 'file') {
            void handleDownloadSingleFile(item);
        } else {
            void downloadMultipleItems([item]);
        }
    };

    const handleSelectItem = (selectedItem: S3Item) => {
        setS3Items((prev) =>
            prev.map((item) => (selectedItem.path === item.path ? { ...item, selected: !item.selected } : item))
        );
    };

    const selectedItems = s3Items.filter((item) => item.selected);

    const copySelectedPaths = async () => {
        if (selectedItems.length === 0) return;

        try {
            const urls = selectedItems.map((item) =>
                getS3Url(project, project?.storage_config?.bucket || 'apex-connects', item.path, '')
            );
            await navigator.clipboard.writeText(urls.join('\n'));
            enqueueSnackbar(selectedItems.length === 1 ? 'URL copied to clipboard' : 'URLs copied to clipboard', {
                variant: 'success',
            });
        } catch {
            enqueueSnackbar('Unable to copy URLs to clipboard', { variant: 'error' });
        }
    };

    const openMapDialog = (items: S3Item[]) => {
        setMapDialogItems(items);
        setMapDialogOpen(true);
    };

    const closeMapDialog = () => {
        setMapDialogOpen(false);
        setMapDialogItems([]);
    };

    const refScrollContainer = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (refScrollContainer.current) {
            const top = refScrollContainer.current.getBoundingClientRect().top;
            setOffsetTopPage(top);
        }
    }, [selectedItems.length]);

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
            <S3ProjectDataViewSwitch project={project} />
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
                            Downloading
                        </Typography>
                        <LinearProgress
                            variant={
                                typeof downloadProgress?.percentageComplete === 'number'
                                    ? 'determinate'
                                    : 'indeterminate'
                            }
                            value={
                                typeof downloadProgress?.percentageComplete === 'number'
                                    ? downloadProgress?.percentageComplete
                                    : undefined
                            }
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
                                {downloadProgress?.total
                                    ? `${prettyBytes(downloadProgress?.progress || 0)} / ${prettyBytes(downloadProgress.total)}`
                                    : `${prettyBytes(downloadProgress?.progress || 0)} received`}
                            </Typography>
                            {typeof downloadProgress?.percentageComplete === 'number' && (
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                                    {downloadProgress?.percentageComplete}%
                                </Typography>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            </Snackbar>
            {/* Filter controls */}
            <Paper sx={{ mb: 2, p: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        label="Filter by name"
                        placeholder="Search files and folders..."
                        value={nameFilter}
                        onChange={(e) => setNameFilter(e.target.value)}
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
                    {downloadSingleFileIsPending && <>pending!</>}
                    <TextField
                        label="Filter by extension"
                        placeholder="e.g. dcm, png, txt..."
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

            {selectedItems.length > 0 && (
                <Box sx={{ mb: 1 }}>
                    <Button
                        onClick={() => setS3Items((prev) => prev.map((item) => ({ ...item, selected: false })))}
                        size="small"
                        variant="contained"
                        color="error"
                        sx={{ mr: 1 }}
                    >
                        <XCircle size={16} style={{ marginRight: '4px' }} />
                        Unselect all
                    </Button>
                    <Button size="small" variant="contained" color="primary" onClick={() => void downloadSelected()}>
                        <DownloadIcon style={{ marginRight: '4px' }} size={16} />
                        Download{' '}
                        {selectedItems.length > 1
                            ? `${selectedItems.length} as .tar`
                            : selectedItems[0].type === 'file'
                              ? `${selectedItems[0].name}`
                              : `${selectedItems[0].name} folder`}
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => void copySelectedPaths()}
                        sx={{ ml: 1 }}
                    >
                        Copy Path
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        disabled={selectedItems.length === 0}
                        onClick={() => openMapDialog(selectedItems)}
                        sx={{ ml: 1 }}
                    >
                        <DatabaseZap style={{ marginRight: '4px' }} size={16} />
                        Use with apps
                    </Button>
                    <S3SelectionReferences projectId={projectId} items={selectedItems} />
                </Box>
            )}

            {projectId && (
                <MapS3DataToDatatypeDialog
                    open={mapDialogOpen}
                    projectId={projectId}
                    items={mapDialogItems}
                    onClose={closeMapDialog}
                    onRegistered={() => setS3Items((prev) => prev.map((item) => ({ ...item, selected: false })))}
                />
            )}

            <Box sx={{ mb: 1 }}>
                <Breadcrumbs breadcrumbs={breadcrumbItems} />
            </Box>

            {/* File table */}
            <Box sx={{ overflow: 'auto' }}>
                <FilesTableS3
                    toggleSizeSort={() => {
                        setSortByModified(undefined);
                        setSortByName(undefined);
                        setSortBySize((prev) => (prev === 'desc' ? undefined : prev === 'asc' ? 'desc' : 'asc'));
                    }}
                    toggleModifiedSort={() => {
                        setSortBySize(undefined);
                        setSortByName(undefined);
                        setSortByModified((prev) => (prev === 'desc' ? undefined : prev === 'asc' ? 'desc' : 'asc'));
                    }}
                    toggleNameSort={() => {
                        setSortByModified(undefined);
                        setSortBySize(undefined);
                        setSortByName((prev) => (prev === 'desc' ? undefined : prev === 'asc' ? 'desc' : 'asc'));
                    }}
                    sortBySize={sortBySize}
                    sortByModified={sortByModified}
                    sortByName={sortByName}
                    ref={refScrollContainer}
                    s3Items={filteredS3Items}
                    onClickDownload={handleClickDownload}
                    onUseWithApps={(item) => openMapDialog([item])}
                    isLoading={getS3FilesIsPending}
                    handleUpdateSelection={handleSelectItem}
                    handleClick={handleClick}
                    onScrollToEnd={() => {
                        if (!projectId || !continuationToken) return;
                        void fetchFiles(projectId, searchParams.get('path') ?? '', continuationToken);
                    }}
                    tableContainerProps={{
                        sx: { maxHeight: `calc(100vh - ${offsetTopPage}px)`, overflow: 'auto' },
                    }}
                    bucketName={project?.storage_config?.bucket || 'apex-connects'}
                    currentPath={searchParams.get('path') ?? ''}
                    project={project}
                />
            </Box>
        </Box>
    );
}

export default ProjectDataS3;
