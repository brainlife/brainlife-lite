import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';
import { ReactNode } from 'react';

function PageSectionSkeleton({ action, children }: { action?: boolean; children?: ReactNode }) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2.5, md: 3 },
                border: '1px solid',
                borderColor: 'divider',
                minWidth: 0,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 1.5,
                }}
            >
                <Skeleton variant="text" width={120} height={28} />
                {action && <Skeleton variant="rounded" width={56} height={30} sx={{ borderRadius: 1 }} />}
            </Box>
            {children ?? (
                <Stack spacing={1}>
                    <Skeleton variant="text" width="90%" />
                    <Skeleton variant="text" width="72%" />
                </Stack>
            )}
        </Paper>
    );
}

function ResourcePageHeaderSkeleton() {
    return (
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
            <Stack spacing={1} sx={{ flex: 1, minWidth: 0, pt: 0.5 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                    <Skeleton variant="rounded" width={72} height={24} sx={{ borderRadius: '4px' }} />
                    <Skeleton variant="text" width="42%" height={36} />
                </Box>
                <Skeleton variant="text" width="34%" />
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="text" width="92%" />
                <Skeleton variant="text" width="78%" />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, pt: 0.5 }}>
                    {[118, 108, 96, 104, 88].map((width) => (
                        <Skeleton
                            key={width}
                            variant="rounded"
                            width={width}
                            height={28}
                            sx={{ borderRadius: '14px' }}
                        />
                    ))}
                </Box>
            </Stack>
        </Box>
    );
}

function ResourcePageSkeleton() {
    return (
        <Stack spacing={2}>
            <Skeleton height={24} width={220} />

            <Paper elevation={0} sx={{ display: 'flex', gap: 1, p: 1, borderRadius: 4 }}>
                <Skeleton variant="rounded" width={120} height={42} sx={{ borderRadius: 2 }} />
                <Skeleton variant="rounded" width={120} height={42} sx={{ borderRadius: 2 }} />
            </Paper>

            <Paper
                elevation={0}
                sx={{
                    px: 2.5,
                    py: 2,
                    minWidth: 0,
                }}
            >
                <ResourcePageHeaderSkeleton />
            </Paper>

            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>
                        <PageSectionSkeleton>
                            <Skeleton variant="text" width="88%" sx={{ mb: 2 }} />
                            <Skeleton variant="rounded" height={40} sx={{ mb: 1, borderRadius: 1 }} />
                            <Stack spacing={1}>
                                <Skeleton variant="rounded" height={44} />
                                <Skeleton variant="rounded" height={44} />
                                <Skeleton variant="rounded" height={44} />
                            </Stack>
                        </PageSectionSkeleton>

                        <PageSectionSkeleton>
                            <Stack spacing={1.5}>
                                {[160, 180, 150, 170].map((valueWidth) => (
                                    <Box key={valueWidth} sx={{ display: 'flex', gap: 2 }}>
                                        <Skeleton variant="text" width={160} />
                                        <Skeleton variant="text" width={valueWidth} sx={{ flex: 1 }} />
                                    </Box>
                                ))}
                            </Stack>
                        </PageSectionSkeleton>
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Stack spacing={2}>
                        <PageSectionSkeleton action>
                            <Stack spacing={1.5}>
                                <Skeleton variant="rounded" width={88} height={24} />
                                <Skeleton variant="text" width="72%" />
                            </Stack>
                        </PageSectionSkeleton>

                        <PageSectionSkeleton>
                            <Skeleton variant="rounded" height={40} sx={{ mb: 2, borderRadius: 1 }} />
                            <Stack spacing={1}>
                                <Skeleton variant="rounded" height={48} />
                                <Skeleton variant="rounded" height={48} />
                            </Stack>
                        </PageSectionSkeleton>

                        <PageSectionSkeleton>
                            <Stack spacing={2}>
                                <Box>
                                    <Skeleton variant="text" width={56} height={22} sx={{ mb: 0.75 }} />
                                    <Skeleton variant="rounded" width={160} height={32} />
                                </Box>
                                <Box>
                                    <Skeleton variant="text" width={64} height={22} sx={{ mb: 0.75 }} />
                                    <Skeleton variant="rounded" width={140} height={32} />
                                </Box>
                            </Stack>
                        </PageSectionSkeleton>
                    </Stack>
                </Grid>
            </Grid>
        </Stack>
    );
}

export default ResourcePageSkeleton;
