import { Box, Divider, Paper, Skeleton, Stack } from '@mui/material';

function ResourceRowSkeleton() {
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, px: 1.5, py: 1.25 }}>
            <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Skeleton variant="text" width="36%" height={22} />
                    <Skeleton variant="rounded" width={64} height={20} sx={{ borderRadius: '12px' }} />
                </Box>
                <Skeleton variant="text" width="72%" height={16} />
                <Stack direction="row" spacing={1.25}>
                    <Skeleton variant="text" width={88} height={14} />
                    <Skeleton variant="text" width={120} height={14} />
                    <Skeleton variant="text" width={72} height={14} />
                </Stack>
            </Stack>
        </Box>
    );
}

function ResourcesPageSkeleton() {
    return (
        <Paper
            elevation={0}
            sx={{
                overflow: 'hidden',
                width: '100%',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Stack divider={<Divider />}>
                <ResourceRowSkeleton />
                <ResourceRowSkeleton />
                <ResourceRowSkeleton />
            </Stack>
        </Paper>
    );
}

export default ResourcesPageSkeleton;
