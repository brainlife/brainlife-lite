import { Box, Paper, Skeleton, Stack } from '@mui/material';

function ResearchPublicationCardSkeleton() {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2, md: 3 },
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
            }}
        >
            <Box sx={{ display: 'flex', gap: 2 }}>
                <Skeleton variant="circular" width={72} height={72} sx={{ flexShrink: 0 }} />
                <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                    <Skeleton variant="text" width="55%" height={28} />
                    <Skeleton variant="text" width="90%" />
                    <Skeleton variant="text" width="75%" />
                    <Box sx={{ display: 'flex', gap: 1, pt: 0.5 }}>
                        <Skeleton variant="rounded" width={72} height={24} />
                        <Skeleton variant="rounded" width={72} height={24} />
                    </Box>
                </Stack>
            </Box>
        </Paper>
    );
}

function ResearchPublicationsSkeleton() {
    return (
        <Stack spacing={2}>
            <ResearchPublicationCardSkeleton />
            <ResearchPublicationCardSkeleton />
            <ResearchPublicationCardSkeleton />
        </Stack>
    );
}

export default ResearchPublicationsSkeleton;
