import { Box, Heading, Input, Text } from '@chakra-ui/react';
import useGetPublicProjects from '../hooks/useGetPublicProject';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsPageListItem from './ProjectsPageListItem';

function PublicProjects() {
    const { data, isLoading, isError } = useGetPublicProjects();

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
                    Did not find any public projects
                </Text>
            </>
        );
    }

    return (
        <Box>
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                Public Projects
            </Heading>
            <Input mb="2" py="6" placeholder="Search my projects" />
            {(data?.projects || []).map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
