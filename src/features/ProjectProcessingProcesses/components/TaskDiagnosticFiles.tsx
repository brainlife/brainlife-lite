import {
    Breadcrumbs,
    Button,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Stack,
    Typography,
} from '@mui/material';
import { FileText, Folder } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ITaskDiagnosticFile } from '@models/TaskDiagnostics.model';

interface Props {
    directory: string;
    files: ITaskDiagnosticFile[];
    selectedPath: string;
    hasMore: boolean;
    loadingMore: boolean;
    onDirectory: (path: string) => void;
    onFile: (path: string) => void;
    onLoadMore: () => void;
}

export default function TaskDiagnosticFiles({
    directory,
    files,
    selectedPath,
    hasMore,
    loadingMore,
    onDirectory,
    onFile,
    onLoadMore,
}: Props) {
    const parts = directory.split('/').filter(Boolean);
    return (
        <Stack spacing={1}>
            <Breadcrumbs aria-label="Diagnostic file directory">
                <Button size="small" onClick={() => onDirectory('')}>
                    Task files
                </Button>
                {parts.map((part, index) => (
                    <Button key={index} size="small" onClick={() => onDirectory(parts.slice(0, index + 1).join('/'))}>
                        {part}
                    </Button>
                ))}
            </Breadcrumbs>
            <List dense aria-label="Diagnostic files" disablePadding>
                {files.map((file) => {
                    const path = directory ? `${directory}/${file.filename}` : file.filename;
                    return (
                        <ListItemButton
                            key={file.filename}
                            selected={selectedPath === path}
                            onClick={() => (file.directory ? onDirectory(path) : onFile(path))}
                        >
                            <ListItemIcon>
                                {file.directory ? <Folder size={18} /> : <FileText size={18} />}
                            </ListItemIcon>
                            <ListItemText
                                primary={file.filename}
                                secondary={
                                    file.directory
                                        ? 'Folder'
                                        : [
                                              file.attrs.size == null ? '' : prettyBytes(file.attrs.size),
                                              file.attrs.mtime
                                                  ? new Date(file.attrs.mtime * 1000).toLocaleString()
                                                  : '',
                                          ]
                                              .filter(Boolean)
                                              .join(' · ')
                                }
                                slotProps={{ primary: { sx: { overflowWrap: 'anywhere' } } }}
                            />
                        </ListItemButton>
                    );
                })}
            </List>
            {!files.length && <Typography variant="body2">No saved files in this folder.</Typography>}
            {hasMore && (
                <Button onClick={onLoadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading more files…' : 'Load more files'}
                </Button>
            )}
        </Stack>
    );
}
