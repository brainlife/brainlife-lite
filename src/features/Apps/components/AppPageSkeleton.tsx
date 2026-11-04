import Page from '@/components/Layout/Page';
import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';

function AppPageSkeleton() {
    return (
        <Page>
            <Stack spacing={1}>
                <Skeleton height={24} width={220} />
                <Paper elevation={0} sx={{ display: 'flex', gap: 1, p: 1, borderRadius: 4 }}>
                    <Skeleton variant="rounded" width={120} height={42} sx={{ borderRadius: 2 }} />
                    <Skeleton variant="rounded" width={120} height={42} sx={{ borderRadius: 2 }} />
                </Paper>
                <Stack spacing={2}>
                    <Paper elevation={0} sx={{ px: 2.5, py: 2, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                            <Skeleton
                                variant="rounded"
                                sx={{
                                    width: { xs: 80, md: 104 },
                                    height: { xs: 80, md: 104 },
                                    flexShrink: 0,
                                    borderRadius: 2,
                                }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Skeleton variant="text" width="36%" height={36} />
                                <Skeleton variant="text" width="92%" />
                                <Skeleton variant="text" width="70%" />
                            </Box>
                        </Box>
                        <Skeleton variant="rounded" width={148} height={28} sx={{ mt: 1.5, borderRadius: '14px' }} />
                    </Paper>
                    <Grid container spacing={2} alignItems="flex-start">
                        <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                            <Stack spacing={2}>
                                <Skeleton variant="rounded" height={160} />
                                <Skeleton variant="rounded" height={120} />
                                <Skeleton variant="rounded" height={200} />
                            </Stack>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Stack spacing={2}>
                                <Skeleton variant="rounded" height={120} />
                                <Skeleton variant="rounded" height={160} />
                                <Skeleton variant="rounded" height={120} />
                            </Stack>
                        </Grid>
                    </Grid>
                </Stack>
            </Stack>
        </Page>
    );
}

export default AppPageSkeleton;
