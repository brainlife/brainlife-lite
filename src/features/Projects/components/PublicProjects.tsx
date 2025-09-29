import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { IProject } from '@models/Project.model';
import { Skeleton } from '@mui/material';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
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
            <Typography color="error">
                There was an error, please refresh the page. If the issue persists, please contact the brainlife team.
            </Typography>
        );
    }

    if (isLoading || !data || !filteredProjects) {
        return (
            <Box sx={{ width: '100%' }}>
                <Skeleton height={80} width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height={80} width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height={80} width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
                <Skeleton height={80} width="100%" sx={{ transform: 'none', transformOrigin: '0 0', mt: 2 }} />
            </Box>
        );
    }

    if (data && data.length === 0) {
        return (
            <Typography display="inline" color="warning">
                Did not find any public projects
            </Typography>
        );
    }

    return (
        <Box>
            <InputDebounced
                fullWidth
                sx={{ mt: 2, mb: 1 }}
                debounceMs={200}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search my projects"
            />
            {filteredProjects.length === 0 && <Typography color="warning">No projects found</Typography>}
            {filteredProjects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
