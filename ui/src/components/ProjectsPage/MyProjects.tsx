import { Input, Box, Heading } from '@chakra-ui/react';
import ProjectsPageListItem from './ProjectsPageListItem';
import useGetProjects from '../../hooks/useGetProjects';

function MyProjects() {
    const { data } = useGetProjects('mock-user-id');

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                My Projects
            </Heading>

            <Input my="3" py="6" placeholder="Search my projects" />

            {data.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
