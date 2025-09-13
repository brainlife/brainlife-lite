import { getAuth } from '@/Auth';
import { Box, Heading, Skeleton } from '@chakra-ui/react';
import ProjectPublicationNewForm from '@features/ProjectPublicationNew/components/ProjectPublicationNewForm';

function ProjectPublicationNew() {
    const { payload, isInitialized } = getAuth();

    if (!isInitialized) {
        return (
            <Box>
                <Skeleton mb="10" w="50%" h="20px" />
                <Skeleton mb="8" h="40px" />
                <Skeleton mb="8" h="40px" />
                <Skeleton mb="8" h="40px" />
                <Skeleton mb="8" h="40px" />
                <Skeleton mb="8" h="40px" />
                <Skeleton mb="8" h="40px" />
            </Box>
        );
    }

    return (
        <Box>
            <Heading size="md" color="primary" mb="4">
                New Publication
            </Heading>

            <ProjectPublicationNewForm userSub={payload?.sub?.toString() || ''} />
        </Box>
    );
}

export default ProjectPublicationNew;
