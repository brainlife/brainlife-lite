import { Box, Skeleton, Stack } from '@mui/material';

function ProjectPageSkeleton() {
    return (
        <>
            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Skeleton height={20} width={220} />
                <Skeleton variant="rounded" height={36} width={88} sx={{ borderRadius: 1 }} />
            </Box>

            <Box sx={{ display: 'flex', gap: 1, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
                {[88, 64, 96, 80, 104].map((width) => (
                    <Skeleton key={width} height={40} width={width} />
                ))}
            </Box>

            <Box
                sx={{
                    mt: 3,
                    mb: 3,
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 2,
                }}
            >
                <Skeleton
                    variant="rounded"
                    sx={{
                        width: { xs: 70, md: 90 },
                        height: { xs: 70, md: 90 },
                        flexShrink: 0,
                        borderRadius: 2,
                    }}
                />
                <Stack spacing={1} sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                        <Skeleton variant="rounded" width={72} height={24} sx={{ borderRadius: '4px' }} />
                        <Skeleton variant="text" width="42%" height={32} />
                    </Box>
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="72%" />
                    <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
                        <Skeleton variant="rounded" width={88} height={28} />
                        <Skeleton variant="rounded" width={72} height={28} />
                        <Skeleton variant="rounded" width={96} height={28} />
                    </Stack>
                </Stack>
            </Box>

            <Skeleton height="60vh" width="100%" sx={{ transformOrigin: '0 0', transform: 'none' }} />
        </>
    );
}

export default ProjectPageSkeleton;
