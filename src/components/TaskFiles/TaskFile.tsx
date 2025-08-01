import { getAuth } from '@/Auth';
import { ITaskFile } from '@/hooks/useGetTaskFilesByTaskIdAndParam';
import { TableCell, TableRow, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { TaskFilesTableCell, TaskFilesTableRow } from './TaskFiles.styles';

export const getDownloadURLForFile = (taskId: string, filePathAndName?: string) => {
    const { jwt } = getAuth();
    let url = `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/`;
    if (filePathAndName) url += `${filePathAndName}/`;
    url += `?at=${jwt}`;
    return url;
};

function TaskFile({ file, taskId, depth, path }: { file: ITaskFile; path: string; taskId: string; depth: number }) {
    const prettySize = prettyBytes(file.attrs.size || 0);
    const { enqueueSnackbar } = useSnackbar();

    const handleSelectFile = () => {
        const downloadPath = getDownloadURLForFile(taskId, path); // path includes the filename
        enqueueSnackbar({
            message: 'Downloading file',
            variant: 'info',
        });
        alert(downloadPath);
        document.location = downloadPath;
    };

    return (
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
                    {new Date((file.attrs.mtime || 0) * 1000).toLocaleString()}
                </Typography>
            </TableCell>
            <TableCell sx={[TaskFilesTableCell, { paddingLeft: '8px' }]}>
                <Typography variant="body2" sx={{ fontSize: '10px' }}>
                    {file.attrs.mode_string}
                </Typography>
            </TableCell>
        </TableRow>
    );
}

export default TaskFile;
