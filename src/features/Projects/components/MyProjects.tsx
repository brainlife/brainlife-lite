import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import InputDebounced from '@/components/InputDebounced';
import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@models/Project.model';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { Shield, UserRound, Users } from 'lucide-react';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Link as ReactRouterLink } from 'react-router-dom';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsPageListItem from './ProjectsPageListItem';

let debounce: NodeJS.Timeout;

const stickySectionHeaderSx = {
    position: 'sticky',
    top: 0,
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    py: 1.5,
    mb: 2,
    bgcolor: 'background.default',
    borderBottom: 1,
    borderColor: 'divider',
} as const;

type ProjectSectionProps = {
    title: string;
    icon: ReactNode;
    projects: IProject[];
    filteredProjects: IProject[];
    searchTerm: string;
    emptyMessage: string;
};

function ProjectSection({ title, icon, projects, filteredProjects, searchTerm, emptyMessage }: ProjectSectionProps) {
    const visibleCount = searchTerm === '' ? projects.length : filteredProjects.length;
    const isEmpty = visibleCount === 0;

    return (
        <Box component="section" sx={{ mb: 4 }}>
            <Box sx={stickySectionHeaderSx}>
                <Box sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center' }}>{icon}</Box>
                <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{ flexGrow: 1, letterSpacing: 0.6, textTransform: 'uppercase' }}
                >
                    {title} ({visibleCount})
                </Typography>
            </Box>
            {isEmpty && (
                <Typography color="warning" variant="body2" sx={{ py: 1 }}>
                    {searchTerm === '' ? emptyMessage : 'No projects found.'}
                </Typography>
            )}
            <Stack spacing={1} sx={{ margin: '0 4px' }}>
                {filteredProjects.map((project) => (
                    <ProjectsPageListItem key={project._id} {...project} />
                ))}
            </Stack>
        </Box>
    );
}

function MyProjects() {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(projectQueries.list.userProjects(auth.payload.sub?.toString()));

    const ownedProjects = useMemo(() => {
        return [...(data?.owns || [])];
    }, [data]);
    const memberOfProjects = useMemo(() => {
        return [...(data?.memberOf || [])];
    }, [data]);
    const guestOfProjects = useMemo(() => {
        return [...(data?.guestOf || [])];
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

    if ((data?.owns || []).length === 0 && (data?.memberOf || []).length === 0 && (data?.guestOf || []).length === 0) {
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
