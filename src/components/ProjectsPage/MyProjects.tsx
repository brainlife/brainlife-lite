import { Box, Heading, Input } from '@chakra-ui/react';
import useGetProjects from '../../hooks/useGetProjects';
import ProjectsPageListItem from './ProjectsPageListItem';

function MyProjects() {
    const { data } = useGetProjects('mock-user-id');

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                My Projects
            </Heading>

            <Input mb="2" py="6" placeholder="Search my projects" />

            {data.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
