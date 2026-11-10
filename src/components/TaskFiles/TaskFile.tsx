import { useAuth } from '@/contexts/AuthContext';
import { ITaskFile } from '@/hooks/taskFileQueries';
import { TaskFileRunProps } from '@/hooks/useTaskFileList';
import { useTaskFileDownload } from '@/hooks/useTaskFileDownload';
import { TableCell, TableRow, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { TaskFilesTableCell, TaskFilesTableRow } from './TaskFiles.styles';
import { getDownloadURLForFile } from './TaskFile.helpers';

function TaskFile({
    file,
    taskId,
    depth,
    path,
    awsRunId,
    runInvalidated,
    onRunInvalidated,
}: TaskFileRunProps & { file: ITaskFile; path: string; taskId: string; depth: number }) {
    const savedFile = useTaskFileDownload({ taskId, awsRunId, runInvalidated, onRunInvalidated, path });
    const prettySize = prettyBytes(file.attrs.size || 0);
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();

    const handleSelectFile = () => {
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
                    <Typography variant="body2" sx={{ fontSize: '10px', paddingLeft: `${depth * 2}rem` }}>
                        {file.filename || ''}
                    </Typography>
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
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {file.attrs.mode_string}
                    </Typography>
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
        </>
    );
}

export default TaskFile;
