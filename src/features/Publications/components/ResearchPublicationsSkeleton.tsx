import { Box, Divider, Paper, Skeleton, Stack } from '@mui/material';

function ResearchPublicationRowSkeleton() {
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, p: 1.5 }}>
            <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                <Skeleton variant="text" width="48%" height={22} />
                <Skeleton variant="text" width="80%" height={16} />
                <Box sx={{ display: 'flex', gap: 0.75 }}>
                    <Skeleton variant="circular" width={24} height={24} />
                    <Skeleton variant="circular" width={24} height={24} />
                    <Skeleton variant="circular" width={24} height={24} />
                </Box>
            </Stack>
        </Box>
    );
}

function ResearchPublicationsSkeleton() {
    return (
        <Paper elevation={0} sx={{ overflow: 'hidden', width: '100%' }}>
            <Stack divider={<Divider />}>
                <ResearchPublicationRowSkeleton />
                <ResearchPublicationRowSkeleton />
                <ResearchPublicationRowSkeleton />
            </Stack>
        </Paper>
    );
}

export default ResearchPublicationsSkeleton;
