import { Box, Heading, Input, Text } from '@chakra-ui/react';
import useGetPublicProjects from '../hooks/useGetPublicProject';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsPageListItem from './ProjectsPageListItem';
import { ChangeEvent, useEffect, useState } from 'react';
import { IProject } from '../models/Project.model';

let debounce: NodeJS.Timeout;

function PublicProjects() {
    const { data, isLoading, isRefetching, isError } = useGetPublicProjects();
    const [filteredProjects, setFilteredProjects] = useState<IProject[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const handleSearchInput = (event: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredProjects(data?.projects || []);
        } else {
            debounce = setTimeout(() => {
                setFilteredProjects(
                    (data?.projects || []).filter((project) =>
                        (project?.name || '').toLocaleLowerCase().includes(searchTerm.toLocaleLowerCase())
                    )
                );
            }, 300);
        }

        return () => {
            clearTimeout(debounce);
        };
    }, [searchTerm, data?.projects]);

    if (isLoading || isRefetching) {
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
        <Box mb="20">
            <Heading mb={4} fontWeight={600} size="lg" color="primary">
                Public Projects
            </Heading>
            <Input onChange={handleSearchInput} mb="4" py="6" placeholder="Search my projects" />
            {filteredProjects.length === 0 && <Text color="warning">No projects found</Text>}
            {filteredProjects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
