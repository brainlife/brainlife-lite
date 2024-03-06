import { Box, Heading, Input } from '@chakra-ui/react';
import ProjectsPageListItem from './ProjectsPageListItem';
import useGetProjects from '../../hooks/useGetProjects';

function PublicProjects() {
    const { data } = useGetProjects(undefined);

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                Public Projects
            </Heading>

            <Input my="3" py="6" placeholder="Search all public projects" />

            {data.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
