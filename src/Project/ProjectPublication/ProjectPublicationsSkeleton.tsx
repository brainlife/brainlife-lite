import { Skeleton, Stack } from '@chakra-ui/react';

function ProjectPublicationsSkeleton() {
    return (
        <Stack>
            <Skeleton h="200" />
            <Skeleton h="200" />
            <Skeleton h="200" />
        </Stack>
    );
}

export default ProjectPublicationsSkeleton;
