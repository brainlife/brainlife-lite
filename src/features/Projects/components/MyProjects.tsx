import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { Shield, UserRound, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Link as ReactRouterLink } from 'react-router-dom';
import { useMyProjectsFilter } from '../hooks/useProjectsFilter';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function MyProjects() {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const ownedProjects = useMemo(() => [...(data?.owns || [])], [data]);
    const memberOfProjects = useMemo(() => [...(data?.memberOf || [])], [data]);
    const guestOfProjects = useMemo(() => [...(data?.guestOf || [])], [data]);

    const { searchTerm, setSearchTerm, filteredProjects } = useMyProjectsFilter({
        owned: ownedProjects,
        memberOf: memberOfProjects,
        guestOf: guestOfProjects,
    });

    if (isLoading) {
        return (
            <Box sx={{ boxSizing: 'border-box', margin: AppRoutesStyles.margin }}>
                <ProjectsLoadingSkeleton />
            </Box>
        );
    }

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

    if (ownedProjects.length === 0 && memberOfProjects.length === 0 && guestOfProjects.length === 0) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'Projects' }]} sx={{ mb: 2 }} />
                <Typography display="inline" color="warning">
                    You are not part of any projects yet.
                </Typography>{' '}
                <Link color="primary" component={ReactRouterLink} to="/projects/new">
                    Click here to get started.
                </Link>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 4 }}>
            <Breadcrumbs breadcrumbs={[{ name: 'Projects' }]} sx={{ mb: 1 }} />
            <InputDebounced
                fullWidth
                sx={{ mt: 2, mb: 3 }}
                debounceMs={200}
                value={searchTerm}
                onDebouncedChange={setSearchTerm}
                placeholder="Search my projects"
            />

            <ProjectSection
                title="Projects you are an admin of"
                icon={<Shield size={18} />}
                projects={ownedProjects}
                filteredProjects={filteredProjects.owned}
                searchTerm={searchTerm}
                emptyMessage="You do not own any projects."
            />
            <ProjectSection
                title="Projects you are a member of"
                icon={<Users size={18} />}
                projects={memberOfProjects}
                filteredProjects={filteredProjects.memberOf}
                searchTerm={searchTerm}
                emptyMessage="You are not a member of any projects."
            />
            <ProjectSection
                title="Projects you are a guest of"
                icon={<UserRound size={18} />}
                projects={guestOfProjects}
                filteredProjects={filteredProjects.guestOf}
                searchTerm={searchTerm}
                emptyMessage="You are not a guest of any projects."
            />
        </Box>
    );
}

export default MyProjects;
