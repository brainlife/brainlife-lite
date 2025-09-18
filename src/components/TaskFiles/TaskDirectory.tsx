import { ITaskFile, taskFileQueries } from '@/hooks/taskFileQueries';
import { Box, IconButton, Skeleton, TableCell, TableRow, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Download, Folder, RefreshCcw } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import prettyBytes from 'pretty-bytes';
import { Fragment, useState } from 'react';
import TaskFile, { getDownloadURLForFile } from './TaskFile';
import { useAuth } from '@/contexts/AuthContext';
import { TaskFilesTableCell, TaskFilesTableRow } from './TaskFiles.styles';

function TaskDirectory({
    taskId,
    path,
    file,
    depth,
}: {
    taskId: string;
    path: string;
    file: ITaskFile;
    depth: number;
}) {
    const [loadDirectory, setLoadDirectory] = useState(false);
    const {
        data,
        isLoading: getFilesIsLoading,
        isError,
        error,
        refetch,
        isRefetching,
    } = useQuery(taskFileQueries.list(loadDirectory ? taskId : undefined, path));
    const prettySize = prettyBytes(file.attrs.size || 0);
    const { auth } = useAuth();

    const handleSelect = () => {
        setLoadDirectory((prev) => !prev);
    };

    const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth.jwt) return;
        const url = getDownloadURLForFile(taskId, path, auth.jwt);
        enqueueSnackbar({
            message: 'Downloading directory',
            variant: 'info',
        });
        document.location = url;
    };

    const handleRefresh = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        refetch();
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
                        <IconButton
                            sx={{ padding: '4px', margin: '0 2px' }}
                            size="small"
                            aria-label="download"
                            onClick={handleDownload}
                        >
                            <Download size={12} />
                        </IconButton>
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
                        {new Date((file.attrs.mtime || 0) * 1000).toLocaleString()}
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
                    {getFilesIsLoading || isRefetching ? (
                        <TableRow>
                            <TableCell sx={[TaskFilesTableCell, { padding: '0px' }]} colSpan={3}>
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
                    ) : isError ? (
                        <TableRow>
                            <TableCell sx={TaskFilesTableCell} colSpan={3}>
                                <Typography
                                    color="error"
                                    variant="body2"
                                    sx={{ paddingLeft: `${(depth + 1) * 2}rem`, fontSize: '10px' }}
                                >
                                    {error?.message || 'Something went wrong'}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ) : (
                        <>
                            {data?.length === 0 && (
                                <TableRow>
                                    <TableCell>
                                        <Typography>No files</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                            {data?.map((file) => (
                                <Fragment key={file.filename}>
                                    {file.directory ? (
                                        <TaskDirectory
                                            depth={depth + 1}
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            file={file}
                                        />
                                    ) : (
                                        <TaskFile
                                            taskId={taskId || ''}
                                            path={`${path}/${file.filename}`}
                                            depth={depth + 1}
                                            file={file}
                                        />
                                    )}
                                </Fragment>
                            ))}
                        </>
                    )}
                </>
            )}
        </>
    );
}

export default TaskDirectory;
