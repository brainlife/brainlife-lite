import { Box, Heading, Input, Link as ChakraLink, Text } from '@chakra-ui/react';
import useGetUserProjects from '../hooks/useGetUserProjects';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsPageListItem from './ProjectsPageListItem';
import { Link } from 'react-router-dom';

function MyProjects() {
    const { data, isLoading, isError } = useGetUserProjects();

    if (isLoading) {
        return (
            <>
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
            </>
        );
    }

    if (isError) {
        return (
            <Text color="error">
                There was an error, please refresh the page. If the issue persists, please contact the brainlife team.
            </Text>
        );
    }

    if ((data?.projects || []).length === 0) {
        return (
            <>
                <Text display="inline" color="warning">
                    You don't have any projects yet.
                </Text>{' '}
                <ChakraLink color="primary" as={Link} to="/projects/new">
                    Click here to get started.
                </ChakraLink>
            </>
        );
    }

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                My Projects
            </Heading>
            <Input mb="2" py="6" placeholder="Search my projects" />
            {(data?.projects || []).map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
