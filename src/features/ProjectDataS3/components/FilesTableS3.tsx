import {
    Box,
    Button,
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
import { ArrowDown, Eye } from 'lucide-react';
import { forwardRef, useCallback, useMemo, useState } from 'react';
import type { S3Item } from '../s3.helpers';
import { getS3Url, isVisualizableItem } from '../s3.helpers';
import FilesTableS3Row from './FilesTableS3Row';
import S3PreviewModal from './S3PreviewModal';
import { IProject } from '@/domains/project/Project.model';
import TextPreviewDialog from '@/ui/TextPreviewDialog';

function SortButton({ direction, onClick }: { direction: 'desc' | 'asc' | undefined; onClick: () => void }) {
    return (
        <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={onClick}>
            <ArrowDown
                size="18"
                color={
                    direction === undefined ? 'var(--mui-palette-secondary-dark)' : 'var(--mui-palette-primary-main)'
                }
                style={{
                    transform: `rotate(${direction === 'desc' ? 180 : 0}deg)`,
                    transition: 'transform 0.2s ease',
                }}
            />
        </IconButton>
    );
}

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

        const visualizableFiles = useMemo(() => {
            return s3Items.filter((item) => isVisualizableItem(item, currentPath || ''));
        }, [s3Items, currentPath]);

        const hasVisualizableFiles = visualizableFiles.length > 0;

        const handleItemPreview = (item: S3Item) => {
            if (isVisualizableItem(item, currentPath || '')) {
                setPreviewFiles([item]);
                setIsPreviewModalOpen(true);
                return;
            }

            setTextPreviewFile(item);
        };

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
                                    <SortButton direction={sortByName} onClick={toggleNameSort} />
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
                                        <SortButton direction={sortBySize} onClick={toggleSizeSort} />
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
                                        <SortButton direction={sortByModified} onClick={toggleModifiedSort} />
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ textAlign: 'right' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {s3Items.map((item, index) => (
                                <FilesTableS3Row
                                    key={`${item.path}-${index}`}
                                    item={item}
                                    currentPath={currentPath}
                                    onSelect={handleUpdateSelection}
                                    onNameClick={handleClick}
                                    onPreview={handleItemPreview}
                                    onDownload={onClickDownload}
                                    onUseWithApps={onUseWithApps}
                                />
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
