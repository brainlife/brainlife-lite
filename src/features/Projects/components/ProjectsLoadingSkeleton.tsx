import { Box, Paper, Skeleton, Stack } from '@mui/material';

function ProjectsLoadingSkeleton({ itemCount = 4 }: { itemCount?: number }) {
    return (
        <Stack spacing={1.5} sx={{ width: '100%', boxSizing: 'border-box', mb: 4 }}>
            {Array.from({ length: itemCount }, (_, index) => (
                <Paper
                    key={index}
                    elevation={0}
                    sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        overflow: 'hidden',
                        minHeight: 204,
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: { xs: 2, sm: 2.5 },
                            p: { xs: 2, sm: 2.5 },
                        }}
                    >
                        <Skeleton
                            variant="rounded"
                            width={72}
                            height={72}
                            sx={{ flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'center' } }}
                        />

                        <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'flex-start',
                                    justifyContent: 'space-between',
                                    gap: 1,
                                }}
                            >
                                <Skeleton variant="text" width="38%" height={28} />
                                <Stack direction="row" spacing={0.5}>
                                    <Skeleton variant="rounded" width={64} height={20} />
                                    <Skeleton variant="rounded" width={110} height={20} />
                                    <Skeleton variant="rounded" width={120} height={20} />
                                </Stack>
                            </Box>

                            <Stack direction="row" spacing={1.5}>
                                <Skeleton variant="text" width={120} height={16} />
                                <Skeleton variant="text" width={120} height={16} />
                            </Stack>

                            <Skeleton variant="text" width="92%" />
                            <Skeleton variant="text" width="64%" sx={{ mb: 0.5 }} />

                            <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
                                <Skeleton variant="text" width={88} height={18} />
                                <Skeleton variant="text" width={140} height={18} />
                                <Skeleton variant="text" width={72} height={18} />
                                <Skeleton variant="text" width={80} height={18} />
                            </Stack>

                            <Stack
                                spacing={0.75}
                                sx={{
                                    pt: 1,
                                    borderTop: '1px solid',
                                    borderColor: 'divider',
                                }}
                            >
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <Skeleton variant="text" width={64} height={16} />
                                    <Skeleton variant="rounded" width={72} height={20} />
                                    <Skeleton variant="rounded" width={64} height={20} />
                                    <Skeleton variant="rounded" width={80} height={20} />
                                </Stack>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <Skeleton variant="text" width={40} height={16} />
                                    <Skeleton variant="rounded" width={100} height={24} />
                                    <Skeleton variant="rounded" width={88} height={24} />
                                </Stack>
                            </Stack>
                        </Stack>
                    </Box>
                </Paper>
            ))}
        </Stack>
    );
}

export default ProjectsLoadingSkeleton;
