import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import InputDebounced from '@/components/InputDebounced';
import { Alert, Box, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { Crown, Search, Shield, UserRound, Users } from 'lucide-react';
import { Link as ReactRouterLink } from 'react-router-dom';
import useSearchMyProjects, { EMPTY_MY_PROJECTS_FILTERS } from '../hooks/useSearchMyProjects';
import MyProjectsFilters from './MyProjectsFilters';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function MyProjects() {
    const {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        iOwnProjects,
        adminProjects: ownedProjects,
        memberOfProjects,
        guestOfProjects,
        filteredProjects,
        filteredCount,
        totalCount,
        isLoading,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingUsers,
        isLoadingResources,
        hasNoProjects,
    } = useSearchMyProjects();

    const filtersActive =
        filters.search.trim().length > 0 ||
        filters.apps.length > 0 ||
        filters.datatypes.length > 0 ||
        filters.users.length > 0 ||
        filters.resources.length > 0 ||
        filters.access !== EMPTY_MY_PROJECTS_FILTERS.access;

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Alert severity="error">
                    There was an error loading projects. Please refresh the page or try again later.
                </Alert>
            </Box>
        );
    }

    if (hasNoProjects) {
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
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack sx={{ mb: 4 }}>
                <Breadcrumbs breadcrumbs={[{ name: 'Projects' }]} sx={{ mb: 1 }} />
                <Typography variant="h5" color="section.projects" fontWeight={700}>
                    My Projects
                </Typography>
                <Typography variant="body1" color="section.projects" sx={{ lineHeight: 1.7 }}>
                    Search and filter projects you administer, contribute to, or follow as a guest.
                </Typography>
            </Stack>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 3,
                    flexDirection: { xs: 'column', md: 'row' },
                    minWidth: 0,
                    width: '100%',
                }}
            >
                <Box
                    sx={{
                        width: { xs: '100%', md: 320 },
                        flexShrink: 0,
                        position: { md: 'sticky' },
                        top: { md: 16 },
                        alignSelf: { md: 'flex-start' },
                    }}
                >
                    <MyProjectsFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        isLoadingApps={isLoadingApps}
                        isLoadingDatatypes={isLoadingDatatypes}
                        isLoadingUsers={isLoadingUsers}
                        isLoadingResources={isLoadingResources}
                        filteredCount={filteredCount}
                        totalCount={totalCount}
                        onFiltersChange={setFilters}
                        onClearFilters={clearFilters}
                    />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0, maxWidth: '100%' }}>
                    <InputDebounced
                        fullWidth
                        debounceMs={250}
                        value={filters.search}
                        onDebouncedChange={(search) => setFilters({ ...filters, search })}
                        placeholder="Search by name or description..."
                        sx={{ mb: 3 }}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={18} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    {isLoading && <ProjectsLoadingSkeleton />}

                    {!isLoading && filteredCount === 0 && (
                        <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <>
                            <ProjectSection
                                title="Projects you own"
                                icon={<Crown size={18} />}
                                projects={iOwnProjects}
                                filteredProjects={filteredProjects.iOwn}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="You do not own any projects."
                            />
                            <ProjectSection
                                title="Projects you are an admin of"
                                icon={<Shield size={18} />}
                                projects={ownedProjects}
                                filteredProjects={filteredProjects.owned}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="You are not an admin of any projects."
                            />
                            <ProjectSection
                                title="Projects you are a member of"
                                icon={<Users size={18} />}
                                projects={memberOfProjects}
                                filteredProjects={filteredProjects.memberOf}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="You are not a member of any projects."
                            />
                            <ProjectSection
                                title="Projects you are a guest of"
                                icon={<UserRound size={18} />}
                                projects={guestOfProjects}
                                filteredProjects={filteredProjects.guestOf}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="You are not a guest of any projects."
                            />
                        </>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default MyProjects;
