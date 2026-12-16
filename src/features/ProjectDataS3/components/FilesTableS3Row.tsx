import { Box, Checkbox, IconButton, TableCell, TableRow, Typography } from '@mui/material';
import { DatabaseZap, Download, Eye, File, Folder } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import type { S3Item } from '../s3.helpers';
import { formatS3Date, getFileExtension, isPreviewableItem } from '../s3.helpers';
import { isTextPreviewableFile } from '@/ui/TextPreviewDialog.helpers';

interface FilesTableS3RowProps {
    item: S3Item;
    currentPath: string;
    onSelect: (item: S3Item) => void;
    onNameClick: (item: S3Item) => void;
    onPreview: (item: S3Item) => void;
    onDownload: (item: S3Item) => void;
    onUseWithApps: (item: S3Item) => void;
}

export default function FilesTableS3Row({
    item,
    currentPath,
    onSelect,
    onNameClick,
    onPreview,
    onDownload,
    onUseWithApps,
}: FilesTableS3RowProps) {
    return (
        <TableRow hover>
            <TableCell>
                <Checkbox checked={item.selected} onChange={() => onSelect(item)} size="small" />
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
                        onClick={() => onNameClick(item)}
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
                {item.type === 'file' && item.size && <Typography variant="body2">{prettyBytes(item.size)}</Typography>}
            </TableCell>
            <TableCell sx={{ textAlign: 'right' }}>
                {item.modified && <Typography variant="body2">{formatS3Date(item.modified)}</Typography>}
            </TableCell>
            <TableCell sx={{ textAlign: 'right' }}>
                <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                    {isPreviewableItem(item, currentPath) && (
                        <IconButton
                            onClick={() => onPreview(item)}
                            size="small"
                            title={isTextPreviewableFile(item.name) ? 'Preview' : 'Visualize'}
                        >
                            <Eye size={16} />
                        </IconButton>
                    )}
                    <IconButton onClick={() => onDownload(item)} title="Download">
                        <Download size={16} />
                    </IconButton>
                    <IconButton onClick={() => onUseWithApps(item)} size="small" title="Use with apps">
                        <DatabaseZap size={16} />
                    </IconButton>
                </Box>
            </TableCell>
        </TableRow>
    );
}
