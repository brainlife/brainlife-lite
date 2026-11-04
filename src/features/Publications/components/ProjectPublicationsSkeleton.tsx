import { Skeleton, Stack } from '@mui/material';

function ProjectPublicationsSkeleton() {
    return (
        <Stack spacing={2} sx={{ my: 2 }}>
            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 1 }} />
            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 1 }} />
            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 1 }} />
        </Stack>
    );
}

export default ProjectPublicationsSkeleton;
