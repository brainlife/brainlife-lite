import useGetPublicProjects from '@/hooks/useGetPublicProject';
import { Box, Text } from '@chakra-ui/react';
import InputDebounced from '@components/InputDebounced';
import ProjectsLoadingSkeleton from '@features/Projects/components/ProjectsLoadingSkeleton';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { IProject } from '@models/Project.model';
import { useEffect, useState } from 'react';

let debounce: NodeJS.Timeout;

function PublicProjects() {
    const { data, isLoading, isRefetching, isError } = useGetPublicProjects();
    const [filteredProjects, setFilteredProjects] = useState<IProject[]>();
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredProjects(data?.projects);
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

    console.log({ data, isLoading, isRefetching, isError });

    if (isError) {
        return (
            <Text color="error">
                There was an error, please refresh the page. If the issue persists, please contact the brainlife team.
            </Text>
        );
    }

    if (isLoading || isRefetching || !data?.projects || !filteredProjects) {
        return (
            <>
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
                <ProjectsLoadingSkeleton />
            </>
        );
    }

    if (data.projects && data.projects.length === 0) {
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
            <InputDebounced mb="4" py="6" placeholder="Search my projects" onDebouncedChange={setSearchTerm} />
            {filteredProjects.length === 0 && <Text color="warning">No projects found</Text>}
            {filteredProjects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
