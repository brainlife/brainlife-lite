import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Link as ReactRouterLink } from 'react-router-dom';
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
            <Box>
                <Skeleton height="80px" width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height="80px" width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height="80px" width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height="80px" width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
            </Box>
        );
    }

    if (isError) {
        return (
            <Typography color="error">
                There was an error, please refresh the page. If the issue persists, please contact the brainlife team.
            </Typography>
        );
    }

    if ((data?.owns || []).length === 0 && (data?.memberOf || []).length === 0 && (data?.guestOf || []).length === 0) {
        return (
            <>
                <Typography display="inline" color="warning">
                    You are not part of any projects yet.
                </Typography>{' '}
                <Link color="primary" component={ReactRouterLink} to="/projects/new">
                    Click here to get started.
                </Link>
            </>
        );
    }

    return (
        <Box sx={{ marginBottom: '2rem' }}>
            <InputDebounced
                fullWidth
                sx={{ mt: 2, mb: 1 }}
                debounceMs={200}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search my projects"
            />

            {/* owned projects */}
            <Box sx={{ marginBottom: '1rem' }}>
                <Box py="2" display="flex" alignItems="center">
                    <Typography variant="body1">Projects you are an admin of</Typography>
                </Box>
                {searchTerm === '' && ownedProjects.length === 0 && (
                    <Typography color="warning">You do not own any projects.</Typography>
                )}
                {searchTerm !== '' && filteredProjects.owned.length === 0 && (
                    <Typography color="warning" variant="body2">
                        No projects found.
                    </Typography>
                )}
                {filteredProjects.owned.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Box>

            {/* member projects */}
            <Box sx={{ marginBottom: '1rem' }}>
                <Box py="2" display="flex" alignItems="center">
                    <Typography variant="body1">Projects you are a member of</Typography>
                </Box>
                {searchTerm === '' && memberOfProjects.length === 0 && (
                    <Typography color="warning">You are not a member of any projects</Typography>
                )}
                {searchTerm !== '' && filteredProjects.memberOf.length === 0 && (
                    <Typography color="warning" variant="body2">
                        No projects found.
                    </Typography>
                )}
                {filteredProjects.memberOf.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Box>

            {/* guest projects */}
            <Box>
                <Typography variant="body1">Projects you are a guest of</Typography>
            </Box>
            {searchTerm === '' && guestOfProjects.length === 0 && (
                <Typography color="warning" mb="4" px="4">
                    You are not a guest of any projects
                </Typography>
            )}
            {searchTerm !== '' && filteredProjects.guestOf.length === 0 && (
                <Typography color="warning" variant="body2">
                    No projects found.
                </Typography>
            )}
            {filteredProjects.guestOf.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default MyProjects;
