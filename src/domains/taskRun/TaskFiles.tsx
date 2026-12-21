import {
    Alert,
    Box,
    Button,
    IconButton,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import { Download } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { Fragment, useCallback, useState } from 'react';
import RefreshIconButton from '@/ui/RefreshIconButton';
import TaskDirectory from './TaskDirectory';
import TaskFile from './TaskFile';
import { getDownloadURLForFile } from '../taskFile/TaskFile.helpers';
import { TaskFileRunProps, useTaskFileList } from '@/domains/taskFile/useTaskFileList';

function TaskFiles(props: TaskFileRunProps & { token: string | undefined }) {
    return <TaskFilesRun key={`${props.taskId}:${props.awsRunId || ''}`} {...props} />;
}

function TaskFilesRun({
    taskId,
    awsRunId,
    runInvalidated,
    onRunInvalidated,
    token,
}: TaskFileRunProps & { token: string | undefined }) {
    const [invalid, setInvalid] = useState(false);
    const [selectedPath, setSelectedPath] = useState<string>();
    const onSelectFile = (path?: string) => setSelectedPath((selected) => (selected === path ? undefined : path));
    const invalidateRun = useCallback(() => {
        setInvalid(true);
        onRunInvalidated?.();
    }, [onRunInvalidated]);
    const run = { taskId, awsRunId, runInvalidated: runInvalidated || invalid, onRunInvalidated: invalidateRun };
    const files = useTaskFileList({ ...run, path: '' });
    const { enqueueSnackbar } = useSnackbar();

    const handleDownload = () => {
        if (!taskId || !token) return;
        const url = getDownloadURLForFile(taskId, undefined, token);
        enqueueSnackbar({ message: 'Downloading directory', variant: 'info' });
        document.location = url;
    };
    const handleRefresh = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        files.refresh();
    };
    if (files.invalidated)
        return <Alert severity="warning">These task files changed. Refresh the task to view its current run.</Alert>;
    if (files.loading) return <Skeleton width="100%" height="40px" />;
    if (files.error)
        return (
            <Alert severity="warning" action={<Button onClick={files.refresh}>Retry</Button>}>
                {files.error}
            </Alert>
        );

    let notice = '';
    if (awsRunId && files.metadata) {
        if (files.metadata.provenance === 'legacy' && files.metadata.uploadStatus === 'unknown')
            notice = 'Saved task files may include files from earlier runs.';
        else if (files.metadata.uploadStatus === 'pending')
            notice = 'Task files are still being uploaded. Refresh to check again.';
        else if (['partial', 'failed'].includes(files.metadata.uploadStatus))
            notice = 'The task file upload did not finish. Saved files cannot be verified yet.';
        else if (files.metadata.provenance !== 'current' || files.metadata.uploadStatus !== 'complete')
            notice = 'Task files are not available for this run yet.';
    }
    return (
        <TableContainer sx={{ maxHeight: selectedPath ? 720 : 300, scrollbarColor: 'lightgray white !important' }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                {!awsRunId && (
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
                )}
                <RefreshIconButton
                    isLoading={files.refreshing}
                    tooltip="refresh"
                    iconSize={16}
                    loaderSize={14}
                    size="small"
                    onClick={handleRefresh}
                    sx={{ padding: '4px' }}
                />
            </Box>
            {notice && (
                <Typography variant="caption" color="text.secondary">
                    {notice}
                </Typography>
            )}
            <Table size="small" sx={{ overflow: 'auto' }}>
                <TableBody>
                    {files.files.map((file) => (
                        <Fragment key={file.filename}>
                            {file.directory ? (
                                <TaskDirectory
                                    {...run}
                                    token={token}
                                    selectedPath={selectedPath}
                                    onSelectFile={onSelectFile}
                                    taskId={taskId || ''}
                                    depth={0}
                                    path={file.filename || ''}
                                    file={file}
                                />
                            ) : (
                                <TaskFile
                                    {...run}
                                    token={token}
                                    selectedPath={selectedPath}
                                    onSelectFile={onSelectFile}
                                    taskId={taskId || ''}
                                    path={file.filename || ''}
                                    file={file}
                                    depth={0}
                                />
                            )}
                        </Fragment>
                    ))}
                    {files.available && !files.files.length && (
                        <TableRow>
                            <TableCell colSpan={4}>
                                <Typography variant="caption">No files</Typography>
                            </TableCell>
                        </TableRow>
                    )}
                    {files.hasMore && (
                        <TableRow>
                            <TableCell colSpan={4}>
                                <Button size="small" disabled={files.loadingMore} onClick={files.loadMore}>
                                    {files.loadingMore ? 'Loading…' : 'Load more files'}
                                </Button>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default TaskFiles;
