import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableContainerProps,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { ArrowDown, DatabaseZap, Download, Eye, File, Folder } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { forwardRef, useCallback, useMemo, useState } from 'react';
import type { S3Item } from '../helpers/s3.helpers';
import { getFileExtension, getS3Url, VISUALIZABLE_EXTENSIONS, isNeuroimagingItem } from '../helpers/s3.helpers';
import S3PreviewModal from './S3PreviewModal';
import { IProject } from '@/models/Project.model';
import TextPreviewDialog from '@/components/TextPreviewDialog';
import { isTextPreviewableFile } from '@/components/TextPreviewDialog.helpers';

const isVisualizableItem = (item: S3Item, currentPath: string): boolean => {
    if (item.type === 'file') {
        const ext = getFileExtension(item.name).toLowerCase();
        return VISUALIZABLE_EXTENSIONS.includes(ext);
    }
    // Check if it's a visualizable neuroimaging item (like Zarr slice)
    return isNeuroimagingItem(item.name, item.type, currentPath);
};

const isPreviewableItem = (item: S3Item, currentPath: string): boolean => {
    if (isVisualizableItem(item, currentPath)) return true;
    return item.type === 'file' && isTextPreviewableFile(item.name);
};

interface FilesTableS3Props {
    handleUpdateSelection: (item: S3Item) => void;
    handleClick: (item: S3Item) => void;
    onScrollToEnd: () => void;
    onClickDownload: (item: S3Item) => void;
    onUseWithApps: (item: S3Item) => void;
    onVisualizeAll?: (files: S3Item[]) => void;
    toggleSizeSort: () => void;
    toggleModifiedSort: () => void;
    toggleNameSort: () => void;
    s3Items: S3Item[];
    isLoading: boolean;
    sortBySize: 'desc' | 'asc' | undefined;
    sortByModified: 'desc' | 'asc' | undefined;
    sortByName: 'desc' | 'asc' | undefined;
    tableContainerProps?: TableContainerProps;
    bucketName?: string;
    currentPath?: string;
    project?: IProject | null;
}

const FilesTableS3 = forwardRef<HTMLDivElement, FilesTableS3Props>(
    (
        {
            s3Items,
            isLoading,
            handleUpdateSelection,
            handleClick,
            onScrollToEnd,
            onClickDownload,
            onUseWithApps,
            onVisualizeAll,
            toggleModifiedSort,
            toggleSizeSort,
            toggleNameSort,
            tableContainerProps,
            sortBySize,
            sortByName,
            sortByModified,
            bucketName = '',
            currentPath = '',
            project,
        },
        ref
    ) => {
        const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
        const [previewFiles, setPreviewFiles] = useState<S3Item[]>([]);
        const [textPreviewFile, setTextPreviewFile] = useState<S3Item | null>(null);
        const handleScroll = useCallback(
            (e: React.UIEvent<HTMLDivElement>) => {
                const el = e.currentTarget;
                if (isLoading) return;

                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) {
                    onScrollToEnd();
                }
            },
            [isLoading, onScrollToEnd]
        );

        // Get visualizable files grouped by type
        const visualizableFiles = useMemo(() => {
            return s3Items.filter((item) => isVisualizableItem(item, currentPath || ''));
        }, [s3Items, currentPath]);

        const hasVisualizableFiles = visualizableFiles.length > 0;

        const formatDate = (date: string) => {
            if (!date) return '';
            const d = new Date(date);
            if (isNaN(d.getTime())) return '';
            return d.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        };

        const sizeSortRotation = sortBySize === 'desc' ? 180 : 0;
        const modifiedSortRotation = sortByModified === 'desc' ? 180 : 0;
        const nameSortRotation = sortByName === 'desc' ? 180 : 0;

        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Toolbar with Visualize All button */}
                {hasVisualizableFiles && bucketName && (
                    <Box
                        sx={{
                            p: 1,
                            display: 'flex',
                            justifyContent: 'flex-end',
                            borderBottom: 1,
                            borderColor: 'divider',
                        }}
                    >
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<Eye size={16} />}
                            onClick={() => {
                                setPreviewFiles(visualizableFiles);
                                setIsPreviewModalOpen(true);
                                // Also call the external callback if provided
                                onVisualizeAll?.(visualizableFiles);
                            }}
                            sx={{ minWidth: 'auto' }}
                        >
                            Visualize All ({visualizableFiles.length})
                        </Button>
                    </Box>
                )}

                <TableContainer
                    ref={ref}
                    sx={{
                        flexGrow: 1,
                        position: 'relative',
                        ...tableContainerProps?.sx,
                    }}
                    {...tableContainerProps}
                    onScroll={handleScroll}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ width: 40 }}></TableCell>
                                <TableCell sx={{ width: '35%' }}>
                                    Name
                                    <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={toggleNameSort}>
                                        <ArrowDown
                                            size="18"
                                            color={
                                                sortByName === undefined
                                                    ? 'var(--mui-palette-secondary-dark)'
                                                    : 'var(--mui-palette-primary-main)'
                                            }
                                            style={{
                                                transform: `rotate(${nameSortRotation}deg)`,
                                                transition: 'transform 0.2s ease',
                                            }}
                                        />
                                    </IconButton>
                                </TableCell>
                                <TableCell sx={{ width: 100, textAlign: 'center' }}>Type</TableCell>
                                <TableCell
                                    sx={{
                                        width: 120,
                                        textAlign: 'right',
                                        cursor: 'pointer',
                                        userSelect: 'none',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-end',
                                        }}
                                    >
                                        Size
                                        <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={toggleSizeSort}>
                                            <ArrowDown
                                                size="18"
                                                color={
                                                    sortBySize === undefined
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${sizeSortRotation}deg)`,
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
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-end',
                                        }}
                                    >
                                        Modified
                                        <IconButton
                                            sx={{ marginLeft: '4px' }}
                                            size="small"
                                            onClick={toggleModifiedSort}
                                        >
                                            <ArrowDown
                                                size="18"
                                                color={
                                                    sortByModified === undefined
                                                        ? 'var(--mui-palette-secondary-dark)'
                                                        : 'var(--mui-palette-primary-main)'
                                                }
                                                style={{
                                                    transform: `rotate(${modifiedSortRotation}deg)`,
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
                            {s3Items.map((item, index) => (
                                <TableRow key={`${item.path}-${index}`} hover>
                                    <TableCell>
                                        <Checkbox
                                            checked={item.selected}
                                            onChange={() => handleUpdateSelection(item)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {item.type === 'folder' ? (
                                                <Folder size={16} style={{ fill: 'var(--mui-palette-primary-main)' }} />
                                            ) : (
                                                <File size={16} style={{ color: 'var(--mui-palette-primary-main)' }} />
                                            )}
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    cursor: 'pointer',
                                                    color: 'primary.main',
                                                    '&:hover': { textDecoration: 'underline' },
                                                    textTransform: 'none',
                                                }}
                                                onClick={() => handleClick(item)}
                                            >
                                                {item.name}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'center' }}>
                                        {item.type === 'file' && (
                                            <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>
                                                {getFileExtension(item.name)}
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'right' }}>
                                        {item.type === 'file' && item.size && (
                                            <Typography variant="body2">{prettyBytes(item.size)}</Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'right' }}>
                                        {item.modified && (
                                            <Typography variant="body2">{formatDate(item.modified)}</Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: 'right' }}>
                                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                                            {isPreviewableItem(item, currentPath || '') && (
                                                <IconButton
                                                    onClick={() => {
                                                        if (isVisualizableItem(item, currentPath || '')) {
                                                            setPreviewFiles([item]);
                                                            setIsPreviewModalOpen(true);
                                                            return;
                                                        }

                                                        setTextPreviewFile(item);
                                                    }}
                                                    size="small"
                                                    title={isTextPreviewableFile(item.name) ? 'Preview' : 'Visualize'}
                                                >
                                                    <Eye size={16} />
                                                </IconButton>
                                            )}
                                            <IconButton onClick={() => onClickDownload(item)} title="Download">
                                                <Download size={16} />
                                            </IconButton>
                                            <IconButton
                                                onClick={() => onUseWithApps(item)}
                                                size="small"
                                                title="Use with apps"
                                            >
                                                <DatabaseZap size={16} />
                                            </IconButton>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {isLoading && (
                                <TableRow>
                                    <TableCell colSpan={6} sx={{ padding: '0px' }}>
                                        <Box sx={{ textAlign: 'center', py: 2 }}>
                                            <CircularProgress size={20} />
                                            <Typography variant="body2" sx={{ ml: 1 }}>
                                                Loading...
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Preview Modal */}
                <S3PreviewModal
                    isOpen={isPreviewModalOpen}
                    onClose={() => setIsPreviewModalOpen(false)}
                    files={previewFiles}
                    bucketName={bucketName}
                    currentPath={currentPath}
                    project={project}
                />
                <TextPreviewDialog
                    open={!!textPreviewFile}
                    onClose={() => setTextPreviewFile(null)}
                    fileName={textPreviewFile?.name ?? ''}
                    sourceUrl={
                        textPreviewFile ? getS3Url(project, bucketName, currentPath, textPreviewFile.name) : null
                    }
                    onDownload={
                        textPreviewFile
                            ? () => {
                                  const url = getS3Url(project, bucketName, currentPath, textPreviewFile.name);
                                  window.open(url, '_blank');
                              }
                            : undefined
                    }
                />
            </Box>
        );
    }
);
FilesTableS3.displayName = 'FilesTableS3';

export default FilesTableS3;
