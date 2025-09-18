import { useAuth } from '@/contexts/AuthContext';
import InputDebouncedChakra from '@/components/InputDebouncedChakra';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Text } from '@chakra-ui/react';
import ProjectsLoadingSkeleton from '@features/Projects/components/ProjectsLoadingSkeleton';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { IProject } from '@models/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

function PublicProjects() {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(projectQueries.list.public(auth.payload.sub?.toString() ?? ''));
    const [filteredProjects, setFilteredProjects] = useState<IProject[]>(data ?? []);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredProjects(data ?? []);
        } else {
            setFilteredProjects(
                (data ?? []).filter((project) =>
                    (project?.name || '').toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase())
                )
            );
        }
    }, [searchTerm, data]);

    if (isError) {
        return (
            <Text color="error">
                There was an error, please refresh the page. If the issue persists, please contact the brainlife team.
            </Text>
        );
    }

    if (isLoading || !data || !filteredProjects || filteredProjects.length === 0) {
        return (
            <Box w="100%">
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
            </Box>
        );
    }

    if (data && data.length === 0) {
        return (
            <>
                <Text display="inline" color="warning">
                    Did not find any public projects
                </Text>
            </>
        );
    }

    return (
        <Box mb="20">
            <InputDebouncedChakra mb="4" py="6" placeholder="Search my projects" onDebouncedChange={setSearchTerm} />
            {filteredProjects.length === 0 && <Text color="warning">No projects found</Text>}
            {filteredProjects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
