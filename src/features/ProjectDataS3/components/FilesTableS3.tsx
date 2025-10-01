import {
    Box,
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
import { ArrowDown, Download, File, Folder } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { forwardRef, useCallback } from 'react';
import { S3Item } from '../ProjectDataS3';
import { getFileExtension } from '../helpers/s3.helpers';

interface FilesTableS3Props {
    handleUpdateSelection: (item: S3Item) => void;
    handleClick: (item: S3Item) => void;
    onScrollToEnd: () => void;
    onClickDownload: (item: S3Item) => void;
    toggleSizeSort: () => void;
    toggleModifiedSort: () => void;
    toggleNameSort: () => void;
    s3Items: S3Item[];
    isLoading: boolean;
    sortBySize: 'desc' | 'asc' | undefined;
    sortByModified: 'desc' | 'asc' | undefined;
    sortByName: 'desc' | 'asc' | undefined;
    tableContainerProps?: TableContainerProps;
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
            toggleModifiedSort,
            toggleSizeSort,
            toggleNameSort,
            tableContainerProps,
            sortBySize,
            sortByName,
            sortByModified,
        },
        ref
    ) => {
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
                                    <IconButton sx={{ marginLeft: '4px' }} size="small" onClick={toggleModifiedSort}>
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
                                    <IconButton onClick={() => onClickDownload(item)}>
                                        <Download size={16} />
                                    </IconButton>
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
        );
    }
);

FilesTableS3.displayName = 'FilesTableS3';

export default FilesTableS3;
