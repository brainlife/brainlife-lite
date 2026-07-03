import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import useProjectsFilter from '../hooks/useProjectsFilter';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function PublicProjects() {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(projectQueries.list.public(auth.payload.sub?.toString() ?? ''));
    const projects = data ?? [];
    const { searchTerm, setSearchTerm, filteredProjects } = useProjectsFilter(projects);

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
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

    if (projects.length === 0) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography display="inline" color="warning">
                    Did not find any public projects
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 4 }}>
            <InputDebounced
                fullWidth
                sx={{ mt: 2, mb: 1 }}
                debounceMs={200}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search public projects"
            />
            <ProjectSection
                projects={projects}
                filteredProjects={filteredProjects}
                searchTerm={searchTerm}
                emptyMessage="Did not find any public projects"
            />
        </Box>
    );
}

export default PublicProjects;
