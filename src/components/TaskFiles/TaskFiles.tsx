import { taskFileQueries } from '@/hooks/taskFileQueries';
import { Box, IconButton, Skeleton, Table, TableBody, TableContainer, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { Fragment } from 'react';
import RefreshIconButton from '../RefreshIconButton';
import TaskDirectory from './TaskDirectory';
import TaskFile, { getDownloadURLForFile } from './TaskFile';
import { useAuth } from '@/contexts/AuthContext';

function TaskFiles({ taskId }: { taskId?: string }) {
    const { data, isLoading, isRefetching, isError, error, refetch } = useQuery(taskFileQueries.list(taskId, ''));
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();

    const handleDownload = () => {
        if (!taskId || !auth.jwt) return;
        const url = getDownloadURLForFile(taskId, undefined, auth.jwt);
        enqueueSnackbar({
            message: 'Downloading directory',
            variant: 'info',
        });
        document.location = url;
    };

    const handleRefresh = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        refetch();
    };

    if (isLoading) {
        return <Skeleton width="100%" height="40px" />;
    }

    if (isError) {
        return (
            <Typography variant="body2" color="error">
                {error?.message || 'Error'}
            </Typography>
        );
    }

    return (
        <TableContainer sx={{ maxHeight: '300px', scrollbarColor: 'lightgray white !important' }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Tooltip title="download all" placement="top">
                    <IconButton
                        sx={{ padding: '4px', margin: '0 2px' }}
                        size="small"
                        aria-label="download"
                        onClick={handleDownload}
                    >
                        <Download size={16} />
                    </IconButton>
                </Tooltip>
                <RefreshIconButton
                    isLoading={isRefetching}
                    tooltip="refresh"
                    iconSize={16}
                    loaderSize={14}
                    size="small"
                    onClick={handleRefresh}
                    sx={{ padding: '4px' }}
                />
            </Box>
            <Table size="small" sx={{ overflow: 'auto' }}>
                <TableBody>
                    {(data || []).map((file, index) => {
                        return (
                            <Fragment key={index}>
                                {file.directory ? (
                                    <TaskDirectory
                                        taskId={taskId || ''}
                                        depth={0}
                                        path={file.filename || ''}
                                        file={file}
                                    />
                                ) : (
                                    <TaskFile taskId={taskId || ''} path={file.filename || ''} file={file} depth={0} />
                                )}
                            </Fragment>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default TaskFiles;
