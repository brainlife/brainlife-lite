import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material';

function ProjectsLoadingSkeleton({ itemCount = 4 }: { itemCount?: number }) {
    return (
        <Box sx={{ width: '100%', boxSizing: 'border-box', pt: 0.5, mb: 4 }}>
            <Skeleton variant="rounded" height={60} sx={{ mt: 2, mb: 4 }} />
            {Array.from({ length: itemCount }, (_, index) => (
                <Card key={index} sx={{ borderRadius: 0, my: 1 }}>
                    <CardContent sx={{ p: '0 !important' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', py: 1, px: 1 }}>
                            <Skeleton variant="circular" width={90} height={90} sx={{ flexShrink: 0, mr: 2 }} />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Skeleton variant="text" width="42%" height={28} sx={{ mb: 1 }} />
                                <Skeleton variant="text" width="92%" />
                                <Skeleton variant="text" width="68%" sx={{ mb: 1.5 }} />
                                <Stack direction="row" spacing={0.5}>
                                    <Skeleton variant="rounded" width={72} height={24} />
                                    <Skeleton variant="rounded" width={88} height={24} />
                                </Stack>
                            </Box>
                            <Box sx={{ ml: 2, minWidth: 220, width: 220, flexShrink: 0 }}>
                                <Skeleton variant="text" width="72%" sx={{ mb: 1 }} />
                                <Skeleton variant="text" width="88%" />
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            ))}
        </Box>
    );
}

export default ProjectsLoadingSkeleton;
