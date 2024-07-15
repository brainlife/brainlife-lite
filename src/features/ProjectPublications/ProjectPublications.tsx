import { Box, Button, Heading, Text } from '@chakra-ui/react';
import useGetPublicationsByProjectId from '@hooks/useGetPublicationsByProjectId';
import ProjectPublicationsListItem from '@features/ProjectPublications/components/ProjectPublicationsListItem';
import { Link, useParams } from 'react-router-dom';
import ProjectPublicationsSkeleton from '@features/ProjectPublications/components/ProjectPublicationsSkeleton';
import { AddIcon } from '@chakra-ui/icons';

function ProjectPublications() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetPublicationsByProjectId(projectId);

    if (isLoading) {
        return (
            <Box my="4">
                <ProjectPublicationsSkeleton />
            </Box>
        );
    }

    if (isError) {
        return (
            <Text my="4" color="error">
                There was an error, please try again later
            </Text>
        );
    }

    return (
        <Box my="4" mb="14">
            <Box mb="4" display="flex" justifyContent="space-between" alignItems="center">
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
