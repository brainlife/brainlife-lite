import { Divider, Paper, Skeleton, Stack } from '@mui/material';

function DatatypeCardSkeleton() {
    return (
        <Stack spacing={0.5} sx={{ px: 1.5, py: 1.25 }}>
            <Skeleton variant="rounded" width={160} height={22} />
            <Skeleton variant="text" width="70%" />
            <Skeleton variant="rounded" width={88} height={20} sx={{ borderRadius: '16px' }} />
        </Stack>
    );
}

function DatatypesPageSkeleton() {
    return (
        <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, overflow: 'hidden' }}>
            <Stack divider={<Divider />}>
                <DatatypeCardSkeleton />
                <DatatypeCardSkeleton />
                <DatatypeCardSkeleton />
            </Stack>
        </Paper>
    );
}

export default DatatypesPageSkeleton;
