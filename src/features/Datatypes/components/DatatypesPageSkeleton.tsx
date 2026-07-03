import { Paper, Skeleton, Stack } from '@mui/material';

function DatatypeCardSkeleton() {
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
            <Stack spacing={1}>
                <Skeleton variant="rounded" width="40%" height={24} />
                <Skeleton variant="text" width="90%" />
                <Skeleton variant="text" width="70%" />
            </Stack>
        </Paper>
    );
}

function DatatypesPageSkeleton() {
    return (
        <Stack spacing={2}>
            <DatatypeCardSkeleton />
            <DatatypeCardSkeleton />
            <DatatypeCardSkeleton />
        </Stack>
    );
}

export default DatatypesPageSkeleton;
