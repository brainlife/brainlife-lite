import { useAuth } from '@/contexts/AuthContext';
import { ITaskFile } from '@/domains/taskFile/taskFileQueries';
import { TaskFileRunProps } from '@/domains/taskFile/useTaskFileList';
import { useTaskFileDownload } from '@/domains/taskFile/useTaskFileDownload';
import { Box, Button, IconButton, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import { Download } from 'lucide-react';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { TaskFilesTableCell, TaskFilesTableRow } from './TaskFiles.styles';
import { getDownloadURLForFile } from './TaskFile.helpers';
import TaskFilePreview from './TaskFilePreview';

export interface TaskFileSelection {
    selectedPath?: string;
    onSelectFile: (path?: string) => void;
}

function TaskFile({
    file,
    taskId,
    depth,
    path,
    awsRunId,
    runInvalidated,
    onRunInvalidated,
    selectedPath,
    onSelectFile,
}: TaskFileRunProps & TaskFileSelection & { file: ITaskFile; path: string; taskId: string; depth: number }) {
    const savedFile = useTaskFileDownload({ taskId, awsRunId, runInvalidated, onRunInvalidated, path });
    const prettySize = prettyBytes(file.attrs.size || 0);
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();
    const selected = selectedPath === path;

    const handleSelectFile = () => {
        if (runInvalidated || savedFile.invalidated) return;
        onSelectFile(path);
    };

    const handleDownload = (event?: React.MouseEvent) => {
        event?.stopPropagation();
        event?.preventDefault();
        if (runInvalidated || savedFile.invalidated) return;
        if (awsRunId) {
            void savedFile.download();
            return;
        }
        if (!auth.jwt) return;
        const downloadPath = getDownloadURLForFile(taskId, path, auth.jwt); // path includes the filename
        enqueueSnackbar({
            message: 'Downloading file',
            variant: 'info',
        });
        document.location = downloadPath;
    };

    return (
        <>
            <TableRow onClick={handleSelectFile} sx={TaskFilesTableRow}>
                <TableCell sx={[TaskFilesTableCell]}>
                    <Box sx={{ pl: depth * 4 }}>
                        <Button
                            size="small"
                            color="inherit"
                            aria-expanded={selected}
                            sx={{ minWidth: 0, p: 0, fontSize: '10px', textTransform: 'none' }}
                        >
                            {file.filename || ''}
                        </Button>
                    </Box>
                </TableCell>
                <TableCell sx={[TaskFilesTableCell, { paddingLeft: '8px' }]}>
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {prettySize}
                    </Typography>
                </TableCell>
                <TableCell sx={[TaskFilesTableCell, { paddingLeft: '8px' }]}>
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {awsRunId && file.attrs.mtime === undefined
                            ? '—'
                            : new Date((file.attrs.mtime || 0) * 1000).toLocaleString()}
                    </Typography>
                </TableCell>
                <TableCell sx={[TaskFilesTableCell, { paddingLeft: '8px' }]}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Typography variant="body2" sx={{ fontSize: '10px' }}>
                            {file.attrs.mode_string}
                        </Typography>
                        <Tooltip title="Download file">
                            <IconButton
                                size="small"
                                aria-label={`Download ${file.filename}`}
                                disabled={savedFile.downloading || runInvalidated}
                                onClick={handleDownload}
                            >
                                <Download size={14} />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </TableCell>
            </TableRow>
            {awsRunId && (savedFile.downloading || savedFile.error) && (
                <TableRow>
                    <TableCell colSpan={4} sx={TaskFilesTableCell}>
                        <Typography variant="caption" color={savedFile.error ? 'error' : 'text.secondary'}>
                            {savedFile.error || 'Preparing download…'}
                        </Typography>
                    </TableCell>
                </TableRow>
            )}
            {selected && (
                <TableRow>
                    <TableCell colSpan={4} sx={{ p: 1, whiteSpace: 'normal' }}>
                        <TaskFilePreview
                            taskId={taskId}
                            awsRunId={awsRunId}
                            path={path}
                            size={file.attrs.size}
                            runInvalidated={runInvalidated}
                            onRunInvalidated={onRunInvalidated}
                            onDownload={() => handleDownload()}
                            onClose={() => onSelectFile()}
                        />
                    </TableCell>
                </TableRow>
            )}
        </>
    );
}

export default TaskFile;
