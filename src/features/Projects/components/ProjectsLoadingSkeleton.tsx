import { Box, Divider, Paper, Skeleton, Stack } from '@mui/material';

function ProjectsLoadingSkeleton({ itemCount = 4 }: { itemCount?: number }) {
    return (
        <Paper
            elevation={0}
            sx={{
                overflow: 'hidden',
                width: '100%',
                boxSizing: 'border-box',
                mb: 4,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
            }}
        >
            <Stack divider={<Divider />}>
                {Array.from({ length: itemCount }, (_, index) => (
                    <Box
                        key={index}
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: 'stretch',
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 1.5,
                                px: 1.5,
                                py: 1.25,
                                flex: 1,
                                minWidth: 0,
                            }}
                        >
                            <Skeleton variant="circular" width={56} height={56} sx={{ flexShrink: 0 }} />

                            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 0.75,
                                    }}
                                >
                                    <Skeleton variant="text" width="36%" height={22} />
                                    <Stack direction="row" spacing={0.5}>
                                        <Skeleton variant="rounded" width={56} height={18} />
                                        <Skeleton variant="rounded" width={64} height={18} />
                                    </Stack>
                                </Box>

                                <Skeleton variant="text" width="72%" height={16} />

                                <Stack direction="row" spacing={1.25} sx={{ flexWrap: 'wrap' }}>
                                    <Skeleton variant="text" width={72} height={14} />
                                    <Skeleton variant="text" width={110} height={14} />
                                    <Skeleton variant="text" width={56} height={14} />
                                </Stack>
                            </Stack>
                        </Box>

                        {[0, 1].map((cell) => (
                            <Box
                                key={cell}
                                sx={{
                                    display: { xs: 'none', md: 'flex' },
                                    flexWrap: 'wrap',
                                    alignContent: 'center',
                                    alignItems: 'center',
                                    alignSelf: 'stretch',
                                    gap: 0.5,
                                    pl: 2.5,
                                    pr: 1.5,
                                    py: 1.25,
                                    width: 176,
                                    flexShrink: 0,
                                    overflow: 'hidden',
                                }}
                            >
                                <Skeleton variant="rounded" width={64} height={20} sx={{ borderRadius: '6px' }} />
                                <Skeleton variant="rounded" width={52} height={20} sx={{ borderRadius: '6px' }} />
                                <Skeleton variant="rounded" width={72} height={20} sx={{ borderRadius: '6px' }} />
                            </Box>
                        ))}
                    </Box>
                ))}
            </Stack>
        </Paper>
    );
}

export default ProjectsLoadingSkeleton;
