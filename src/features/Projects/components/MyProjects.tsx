import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Link as ChakraLink, Heading, Input, Text } from '@chakra-ui/react';
import ProjectsLoadingSkeleton from '@features/Projects/components/ProjectsLoadingSkeleton';
import { useQuery } from '@tanstack/react-query';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProjectsPageListItem from './ProjectsPageListItem';

let debounce: NodeJS.Timeout;

function MyProjects() {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const ownedProjects = useMemo(() => {
        return [...(data?.owns || [])].sort(
            (a, b) => new Date(b.update_date || '').valueOf() - new Date(a.update_date || '').valueOf()
        );
    }, [data]);
    const memberOfProjects = useMemo(() => {
        return [...(data?.memberOf || [])].sort(
            (a, b) => new Date(b.update_date || '').valueOf() - new Date(a.update_date || '').valueOf()
        );
    }, [data]);
    const guestOfProjects = useMemo(() => {
        return [...(data?.guestOf || [])].sort(
            (a, b) => new Date(b.update_date || '').valueOf() - new Date(a.update_date || '').valueOf()
        );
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

    if ((data?.owns || []).length === 0 && (data?.memberOf || []).length === 0 && (data?.guestOf || []).length === 0) {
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
        <Box mb="10">
            <Input value={searchTerm} mb="3" py="6" placeholder="Search my projects" onChange={handleSearchInput} />

            {/* owned projects */}
            <Box mb="6">
                <Box py="2" display="flex" alignItems="center">
                    <Heading p="0.4rem 1rem" size="sm" color="gray.500">
                        Projects you are an admin of
                    </Heading>
                </Box>
                {searchTerm === '' && ownedProjects.length === 0 && (
                    <Text color="warning" mb="4" px="4">
                        You do not own any projects.
                    </Text>
                )}
                {searchTerm !== '' && filteredProjects.owned.length === 0 && (
                    <Text color="warning" mb="4" px="4">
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
                    <Heading p="0.4rem 1rem" size="sm" color="gray.500">
                        Projects you are a member of
                    </Heading>
                </Box>
                {searchTerm === '' && memberOfProjects.length === 0 && (
                    <Text color="warning" mb="4" px="4">
                        You are not a member of any projects
                    </Text>
                )}
                {searchTerm !== '' && filteredProjects.memberOf.length === 0 && (
                    <Text color="warning" mb="4" px="4">
                        No projects found.
                    </Text>
                )}
                {filteredProjects.memberOf.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Box>

            {/* guest projects */}
            <Box py="2" display="flex" alignItems="center">
                <Heading p="0.4rem 1rem" size="sm" color="gray.500">
                    Projects you are a guest of
                </Heading>
            </Box>
            {searchTerm === '' && guestOfProjects.length === 0 && (
                <Text color="warning" mb="4" px="4">
                    You are not a guest of any projects
                </Text>
            )}
            {searchTerm !== '' && filteredProjects.guestOf.length === 0 && (
                <Text color="warning" mb="4" px="4">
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
