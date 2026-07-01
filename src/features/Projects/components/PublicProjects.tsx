import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import ProjectsLoadingSkeleton from '@features/Projects/components/ProjectsLoadingSkeleton';
import ProjectsPageListItem from '@features/Projects/components/ProjectsPageListItem';
import { IProject } from '@models/Project.model';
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
            <Box sx={{ paddingTop: '2rem' }} margin={AppRoutesStyles.margin}>
                <Typography color="error">
                    There was an error, please refresh the page. If the issue persists, please contact the brainlife
                    team.
                </Typography>
            </Box>
        );
    }

    if (isLoading) {
        return (
            <Box sx={{ boxSizing: 'border-box', margin: AppRoutesStyles.margin }}>
                <ProjectsLoadingSkeleton />
            </Box>
        );
    }

    if (data && data.length === 0) {
        return (
            <Box sx={{ paddingTop: '2rem' }} margin={AppRoutesStyles.margin}>
                <Typography display="inline" color="warning">
                    Did not find any public projects
                </Typography>
            </Box>
        );
    }

    return (
        <Box style={{ paddingTop: '0.5rem', marginBottom: '2rem' }} margin={AppRoutesStyles.margin}>
            <InputDebounced
                fullWidth
                sx={{ mt: 2, mb: 1 }}
                debounceMs={200}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search public projects"
            />
            {filteredProjects.length === 0 && <Typography color="warning">No projects found</Typography>}
            {filteredProjects.map((project) => (
                <ProjectsPageListItem key={project._id} {...project} />
            ))}
        </Box>
    );
}

export default PublicProjects;
