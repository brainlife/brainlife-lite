import Breadcrumbs from '@/components/Breadcrumbs';
import useGetProjectById from '@/hooks/useGetProjectById';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import ProjectPublicationsListItem from '@features/ProjectPublications/components/ProjectPublicationsListItem';
import ProjectPublicationsSkeleton from '@features/ProjectPublications/components/ProjectPublicationsSkeleton';
import useGetPublicationsByProjectId from '@hooks/useGetPublicationsByProjectId';
import { Link, useParams } from 'react-router-dom';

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
            <Breadcrumbs
                mb="4"
                breadcrumbItems={[
                    { name: 'Projects', path: '/projects' },
                    { name: project?.name, path: `/projects/${projectId}` },
                    { name: 'Publications' },
                ]}
            />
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
