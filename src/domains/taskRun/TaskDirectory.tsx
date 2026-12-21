import { ITaskFile } from '@/domains/taskFile/taskFileQueries';
import { TaskFileRunProps, useTaskFileList } from '@/domains/taskFile/useTaskFileList';
import { Box, Button, IconButton, Skeleton, TableCell, TableRow, Typography } from '@mui/material';
import { Download, Folder, RefreshCcw } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { Fragment, useState } from 'react';
import TaskFile, { TaskFileSelection } from './TaskFile';
import { getDownloadURLForFile } from '../taskFile/TaskFile.helpers';
import { TaskFilesTableCell, TaskFilesTableRow } from '../taskFile/TaskFiles.styles';

function TaskDirectory({
    taskId,
    path,
    file,
    depth,
    awsRunId,
    runInvalidated,
    onRunInvalidated,
    selectedPath,
    onSelectFile,
    token,
}: TaskFileRunProps &
    TaskFileSelection & {
        token: string | undefined;
        taskId: string;
        path: string;
        file: ITaskFile;
        depth: number;
    }) {
    const [loadDirectory, setLoadDirectory] = useState(false);
    const run = { taskId, awsRunId, runInvalidated, onRunInvalidated };
    const files = useTaskFileList({ ...run, path, enabled: loadDirectory });
    const prettySize = prettyBytes(file.attrs.size || 0);

    const handleSelect = () => {
        if (loadDirectory && selectedPath?.startsWith(`${path}/`)) onSelectFile();
        setLoadDirectory((prev) => !prev);
    };

    const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!token) return;
        const url = getDownloadURLForFile(taskId, path, token);
        enqueueSnackbar({
            message: 'Downloading directory',
            variant: 'info',
        });
        document.location = url;
    };

    const handleRefresh = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (loadDirectory) files.refresh();
        else setLoadDirectory(true);
    };

    return (
        <>
            <TableRow onClick={handleSelect} sx={TaskFilesTableRow}>
                <TableCell sx={TaskFilesTableCell}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                            variant="body2"
                            sx={{ paddingLeft: `${depth * 2}rem`, fontSize: '10px', flexGrow: 1 }}
                        >
                            <Folder fill="black" size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                            {file.filename || ''}
                        </Typography>
                        {!awsRunId && (
                            <IconButton
                                sx={{ padding: '4px', margin: '0 2px' }}
                                size="small"
                                aria-label="download"
                                onClick={handleDownload}
                            >
                                <Download size={12} />
                            </IconButton>
                        )}
                        <IconButton sx={{ padding: '4px' }} size="small" aria-label="refresh" onClick={handleRefresh}>
                            <RefreshCcw size={12} />
                        </IconButton>
                    </Box>
                </TableCell>
                <TableCell sx={TaskFilesTableCell}>
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {prettySize}
                    </Typography>
                </TableCell>
                <TableCell sx={TaskFilesTableCell}>
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {awsRunId && file.attrs.mtime === undefined
                            ? '—'
                            : new Date((file.attrs.mtime || 0) * 1000).toLocaleString()}
                    </Typography>
                </TableCell>
                <TableCell sx={TaskFilesTableCell}>
                    <Typography variant="body2" sx={{ fontSize: '10px' }}>
                        {file.attrs.mode_string}
                    </Typography>
                </TableCell>
            </TableRow>
            {loadDirectory && (
                <>
                    {files.loading || files.refreshing ? (
                        <TableRow>
                            <TableCell sx={[TaskFilesTableCell, { padding: '0px' }]} colSpan={4}>
                                <Skeleton
                                    height="20px"
                                    sx={{
                                        borderRadius: '0px',
                                        transformOrigin: '0 0',
                                        transform: 'none',
                                    }}
                                />
                            </TableCell>
                        </TableRow>
                    ) : files.error || files.invalidated ? (
                        <TableRow>
                            <TableCell sx={TaskFilesTableCell} colSpan={4}>
                                <Typography
                                    color="error"
                                    variant="body2"
                                    sx={{ paddingLeft: `${(depth + 1) * 2}rem`, fontSize: '10px' }}
                                >
                                    {files.invalidated ? 'These task files changed. Refresh the task.' : files.error}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ) : (
                        <>
                            {files.available && files.files.length === 0 && (
                                <TableRow>
                                    <TableCell>
                                        <Typography>No files</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                            {files.files.map((file) => (
                                <Fragment key={file.filename}>
                                    {file.directory ? (
                                        <TaskDirectory
                                            {...run}
                                            token={token}
                                            selectedPath={selectedPath}
                                            onSelectFile={onSelectFile}
                                            depth={depth + 1}
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            file={file}
                                        />
                                    ) : (
                                        <TaskFile
                                            {...run}
                                            token={token}
                                            selectedPath={selectedPath}
                                            onSelectFile={onSelectFile}
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            depth={depth + 1}
                                            file={file}
                                        />
                                    )}
                                </Fragment>
                            ))}
                            {files.hasMore && (
                                <TableRow>
                                    <TableCell colSpan={4} sx={TaskFilesTableCell}>
                                        <Button size="small" disabled={files.loadingMore} onClick={files.loadMore}>
                                            {files.loadingMore ? 'Loading…' : `Load more in ${file.filename}`}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )}
                        </>
                    )}
                </>
            )}
        </>
    );
}

export default TaskDirectory;
