import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, Text } from '@chakra-ui/react';
import useGetPublicationsByProjectId from '@hooks/useGetPublicationsByProjectId';
import ProjectPublicationsListItem from '@features/ProjectPublications/components/ProjectPublicationsListItem';
import { Link, useParams } from 'react-router-dom';
import ProjectPublicationsSkeleton from '@features/ProjectPublications/components/ProjectPublicationsSkeleton';
import { AddIcon } from '@chakra-ui/icons';
import useGetProjectById from '@/hooks/useGetProjectById';

function ProjectPublications() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetPublicationsByProjectId(projectId);
    const { data: project } = useGetProjectById(projectId);

    if (isLoading) {
        return (
            <Box my="2">
                <ProjectPublicationsSkeleton />
            </Box>
        );
    }

    if (isError) {
        return (
            <Text my="2" color="error">
                There was an error, please try again later
            </Text>
        );
    }

    return (
        <Box mb="12">
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        {project?.name}
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">Publications</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box mb="4" display="flex" justifyContent="space-between" alignItems="start">
                <Heading size="md" color="primary">
                    Publications for this project
                </Heading>
                <Button as={Link} to="new" width="200px" colorScheme="primary" leftIcon={<AddIcon />}>
                    New Publication
                </Button>
            </Box>
            {data?.count === 0 && <Text color="warning">No publications have been added yet</Text>}
            {(data?.pubs || []).map((publication) => (
                <ProjectPublicationsListItem key={publication._id} {...publication} />
            ))}
        </Box>
    );
}

export default ProjectPublications;
