import { getAuth } from '@/Auth';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import ProjectPublicationNewForm from '@features/ProjectPublicationNew/components/ProjectPublicationNewForm';
import useGetProjectById from '@hooks/useGetProjectById';
import { useParams } from 'react-router-dom';

function ProjectPublicationNew() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: isLoadingProject, isError: isErrorProject } = useGetProjectById(projectId);
    const { payload, isInitialized } = getAuth();

    if (isLoadingProject || !isInitialized) {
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

    if (isErrorProject) {
        return <Text color="error">There was an error, please try again</Text>;
    }

    return (
        <Box>
            <Breadcrumbs
                mb="4"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: data?.name, path: `/projects/${projectId}` },
                    { name: 'Publications', path: `/projects/${projectId}/publications` },
                    { name: 'New' },
                ]}
            />
            <Box>
                <Heading size="md" color="primary" mb="4">
                    New Publication
                </Heading>

                <ProjectPublicationNewForm userSub={payload?.sub?.toString() || ''} />
            </Box>
        </Box>
    );
}

export default ProjectPublicationNew;
