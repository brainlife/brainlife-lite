import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Heading, Skeleton, Text } from '@chakra-ui/react';
import { Link, useParams } from 'react-router-dom';
import { getAuth } from '@/Auth';
import useGetProjectById from '@hooks/useGetProjectById';
import ProjectPublicationNewForm from '@features/ProjectPublicationNew/components/ProjectPublicationNewForm';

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
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        <Text color="primary">{data?.name}</Text>
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}/publications`}>
                        <Text color="primary">Publications</Text>
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">New</Text>
                </BreadcrumbItem>
            </Breadcrumb>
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
