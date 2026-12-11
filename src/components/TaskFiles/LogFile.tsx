import { taskFileQueries } from '@/domains/taskFile/taskFileQueries';
import { Box, IconButton, Skeleton, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import RefreshIconButton from '../RefreshIconButton';
import { getDownloadURLForFile } from './TaskFile.helpers';
import { useAuth } from '@/contexts/AuthContext';

function LogFile({ taskId, fileName }: { taskId?: string; fileName?: string }) {
    const { data, isLoading, isError, refetch, isRefetching } = useQuery(taskFileQueries.download(taskId, fileName));
    const { auth } = useAuth();

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (!taskId || !auth.jwt) return;

        const url = getDownloadURLForFile(taskId, fileName, auth.jwt);
        document.location = url;
    };

    const handleRefresh = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        void refetch();
    };

    if (isLoading) {
        return <Skeleton height="40px" width="100%" />;
    }

    if (isError || typeof data !== 'string') {
        return (
            <Typography color="error" variant="caption">
                Could not load logs
            </Typography>
        );
    }

    return (
        <Box>
            <Box>
                <Tooltip title="Download" placement="top">
                    <IconButton size="small" sx={{ marginBottom: '0.5rem' }} onClick={handleDownload}>
                        <Download size={16} />
                    </IconButton>
                </Tooltip>
                <RefreshIconButton
                    onClick={handleRefresh}
                    tooltip="Refresh"
                    size="small"
                    iconSize={16}
                    loaderSize={14}
                    isLoading={isRefetching}
                    sx={{ marginBottom: '0.5rem' }}
                />
            </Box>
            <Box
                sx={{
                    maxHeight: '250px',
                    overflow: 'auto',
                    padding: '1rem',
                    fontFamily: 'monaco',
                    fontSize: '10px',
                    whiteSpace: 'pre',
                    backgroundColor: '#efefef',
                    scrollbarColor: 'lightgray white',
                }}
            >
                {data}
            </Box>
        </Box>
    );
}

export default LogFile;
