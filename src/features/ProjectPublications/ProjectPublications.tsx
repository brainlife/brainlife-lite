import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { publicationQueries } from '@/hooks/publicationQueries';
import ProjectPublicationsListItem from '@features/ProjectPublications/components/ProjectPublicationsListItem';
import ProjectPublicationsSkeleton from '@features/ProjectPublications/components/ProjectPublicationsSkeleton';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';

function ProjectPublications() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(publicationQueries.byProjectId(projectId));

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
            <Box my="4" display="flex" alignItems="start">
                <Button as={Link} to="new" size="sm" colorScheme="primary" leftIcon={<AddIcon />}>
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
