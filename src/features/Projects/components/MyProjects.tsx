import { Box, Heading, Input, Link as ChakraLink, Text } from '@chakra-ui/react';
import useGetUserProjects from '@hooks/useGetUserProjects';
import ProjectsLoadingSkeleton from '@features/Projects/components/ProjectsLoadingSkeleton';
import ProjectsPageListItem from './ProjectsPageListItem';
import { Link } from 'react-router-dom';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';

let debounce: NodeJS.Timeout;

function MyProjects() {
    const { data, isLoading, isError } = useGetUserProjects();
    const ownedProjects = useMemo(() => {
        return data?.owns?.projects || [];
    }, [data]);
    const memberOfProjects = useMemo(() => {
        return data?.memberOf?.projects || [];
    }, [data]);
    const guestOfProjects = useMemo(() => {
        return data?.guestOf?.projects || [];
    }, [data]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProjects, setFilteredProjects] = useState({
        owned: ownedProjects,
        memberOf: memberOfProjects,
        guestOf: guestOfProjects,
    });

    const handleSearchInput = (event: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
    };

    useEffect(() => {
        if (searchTerm === '') {
            setFilteredProjects({ owned: ownedProjects, memberOf: memberOfProjects, guestOf: guestOfProjects });
        } else {
            debounce = setTimeout(() => {
                setFilteredProjects({
                    owned: ownedProjects.filter((project) =>
                        project.name.toLowerCase().includes(searchTerm.toLowerCase())
                    ),
                    memberOf: memberOfProjects.filter((project) =>
                        project.name.toLowerCase().includes(searchTerm.toLowerCase())
                    ),
                    guestOf: guestOfProjects.filter((project) =>
                        project.name.toLowerCase().includes(searchTerm.toLowerCase())
                    ),
                });
            }, 300);
        }

        return () => {
            clearTimeout(debounce);
        };
    }, [guestOfProjects, memberOfProjects, ownedProjects, searchTerm]);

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

    if (
        (data?.owns?.projects || []).length === 0 &&
        (data?.memberOf?.projects || []).length === 0 &&
        (data?.guestOf?.projects || []).length === 0
    ) {
        return (
            <>
                <Text display="inline" color="warning">
                    You are not part of any projects yet.
                </Text>{' '}
                <ChakraLink color="primary" as={Link} to="/projects/new">
                    Click here to get started.
                </ChakraLink>
            </>
        );
    }

    return (
        <Box mb="20">
            <Heading mb={4} fontWeight={600} size="md" color="primary">
                My Projects
            </Heading>
            <Input value={searchTerm} mb="3" py="6" placeholder="Search my projects" onChange={handleSearchInput} />

            {/* owned projects */}
            <Box mb="6">
                <Box py="2" display="flex" alignItems="center">
                    <Heading p="0.4rem 1rem" ml="120px" size="md" color="primary.400">
                        Projects you are an admin of
                    </Heading>
                </Box>
                {searchTerm === '' && ownedProjects.length === 0 && (
                    <Text color="warning" ml="120px" mb="4" px="4">
                        You do not own any projects.
                    </Text>
                )}
                {searchTerm !== '' && filteredProjects.owned.length === 0 && (
                    <Text color="warning" ml="120px" mb="4" px="4">
                        No projects found.
                    </Text>
                )}
                {filteredProjects.owned.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Box>

            {/* member projects */}
            <Box mb="6">
                <Box py="2" display="flex" alignItems="center">
                    <Heading p="0.4rem 1rem" ml="120px" size="md" color="primary.400">
                        Projects you are a member of
                    </Heading>
                </Box>
                {searchTerm === '' && memberOfProjects.length === 0 && (
                    <Text color="warning" ml="120px" mb="4" px="4">
                        You are not a member of any projects
                    </Text>
                )}
                {searchTerm !== '' && filteredProjects.memberOf.length === 0 && (
                    <Text color="warning" ml="120px" mb="4" px="4">
                        No projects found.
                    </Text>
                )}
                {filteredProjects.memberOf.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Box>

            {/* guest projects */}
            <Box py="2" display="flex" alignItems="center">
                <Heading p="0.4rem 1rem" ml="120px" size="md" color="primary.400">
                    Projects you are a guest of
                </Heading>
            </Box>
            {searchTerm === '' && guestOfProjects.length === 0 && (
                <Text color="warning" ml="120px" mb="4" px="4">
                    You are not a guest of any projects
                </Text>
            )}
            {searchTerm !== '' && filteredProjects.guestOf.length === 0 && (
                <Text color="warning" ml="120px" mb="4" px="4">
                    No projects found.
                </Text>
            )}
            {filteredProjects.guestOf.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
