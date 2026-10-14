import { Box, Paper, Skeleton, Stack } from '@mui/material';

function AppCardSkeleton() {
    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ display: 'flex', gap: 2, p: { xs: 2, md: 2.5 } }}>
                <Skeleton variant="rounded" width={88} height={88} sx={{ flexShrink: 0 }} />
                <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                    <Skeleton variant="text" width="55%" height={28} />
                    <Skeleton variant="text" width="90%" />
                    <Skeleton variant="text" width="75%" />
                    <Box sx={{ display: 'flex', gap: 1, pt: 0.5 }}>
                        <Skeleton variant="rounded" width={100} height={24} />
                        <Skeleton variant="rounded" width={88} height={24} />
                    </Box>
                </Stack>
            </Box>
            <Box
                sx={{
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    px: { xs: 2, md: 2.5 },
                    py: 1.5,
                    bgcolor: 'surfaceMuted',
                    display: 'flex',
                    gap: 0.5,
                }}
            >
                <Skeleton variant="rounded" width={64} height={24} />
                <Skeleton variant="rounded" width={80} height={24} />
                <Skeleton variant="rounded" width={56} height={24} />
            </Box>
        </Paper>
    );
}

function AppsPageSkeleton() {
    return (
        <Stack spacing={2}>
            <AppCardSkeleton />
            <AppCardSkeleton />
            <AppCardSkeleton />
        </Stack>
    );
}

export default AppsPageSkeleton;
