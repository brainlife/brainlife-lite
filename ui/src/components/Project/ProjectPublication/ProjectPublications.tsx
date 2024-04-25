import { Box } from '@chakra-ui/react';
import useGetPublications from '../../../hooks/useGetPublications';
import ProjectPublicationListItem from './ProjectPublicationListItem';

function ProjectPublications() {
    const publications = useGetPublications();
    return (
        <Box>
            {publications.map((publication) => (
                <ProjectPublicationListItem key={publication.id} {...publication} />
            ))}
        </Box>
    );
}

export default ProjectPublications;
