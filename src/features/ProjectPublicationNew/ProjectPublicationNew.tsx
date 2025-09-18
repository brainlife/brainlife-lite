import { useAuth } from '@/contexts/AuthContext';
import { Box, Heading } from '@chakra-ui/react';
import ProjectPublicationNewForm from '@features/ProjectPublicationNew/components/ProjectPublicationNewForm';

function ProjectPublicationNew() {
    const { auth } = useAuth();

    return (
        <Box>
            <Heading size="md" color="primary" mb="4">
                New Publication
            </Heading>

            <ProjectPublicationNewForm userSub={auth.payload?.sub?.toString() || ''} />
        </Box>
    );
}

export default ProjectPublicationNew;
