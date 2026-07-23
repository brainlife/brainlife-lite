import { Box, Skeleton, Stack } from '@mui/material';

function ProjectPageSkeleton() {
    return (
        <>
            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                <Skeleton height={20} width={220} />
                <Skeleton variant="rounded" height={36} width={88} sx={{ borderRadius: 1 }} />
            </Box>

            <Box sx={{ mb: 2.5, display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Skeleton
                    variant="rounded"
                    sx={{
                        width: { xs: 96, sm: 112, md: 120 },
                        height: { xs: 96, sm: 112, md: 120 },
                        flexShrink: 0,
                        borderRadius: 2,
                    }}
                />
                <Stack spacing={1} sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                        <Skeleton variant="rounded" width={72} height={24} sx={{ borderRadius: '4px' }} />
                        <Skeleton variant="text" width="42%" height={36} />
                    </Box>
                    <Skeleton variant="text" width="34%" />
                    <Skeleton variant="text" width="100%" />
                    <Skeleton variant="text" width="78%" />
                </Stack>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}>
                {[88, 64, 96, 80, 104].map((width) => (
                    <Skeleton key={width} height={40} width={width} />
                ))}
            </Box>

            <Skeleton height="75vh" width="100%" sx={{ transformOrigin: '0 0', transform: 'none', mt: 2 }} />
        </>
    );
}

export default ProjectPageSkeleton;
