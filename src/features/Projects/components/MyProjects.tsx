import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import InputDebounced from '@/components/InputDebounced';
import { Alert, Box, InputAdornment, Link, Stack, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import { Link as ReactRouterLink } from 'react-router-dom';
import PaginationBar from '@/components/PaginationBar';
import useSearchMyProjects from '../hooks/useSearchMyProjects';
import MyProjectsFilters from './MyProjectsFilters';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function MyProjects() {
    const {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        projects,
        filteredCount,
        totalCount,
        pageIndex,
        pageSize,
        pageCount,
        pageSizeOptions,
        setPage,
        setPageSize,
        filtersActive,
        isLoading,
        isFetching,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        isLoadingUsers,
        isLoadingResources,
        hasNoProjects,
    } = useSearchMyProjects();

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
                        sx={{ mb: 1 }}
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

                    <PaginationBar
                        pageIndex={pageIndex}
                        pageCount={pageCount}
                        pageSize={pageSize}
                        pageSizeOptions={pageSizeOptions}
                        isFetching={isFetching}
                        onPageChange={setPage}
                        onPageSizeChange={setPageSize}
                    />

                    {(isLoading || isFetching) && <ProjectsLoadingSkeleton />}

                    {!isLoading && !isFetching && filteredCount === 0 && (
                        <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                            <ProjectSection
                                projects={projects}
                                filteredProjects={projects}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="You are not part of any projects yet."
                            />
                        </Box>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <Box sx={{ mt: 2 }}>
                            <PaginationBar
                                pageIndex={pageIndex}
                                pageCount={pageCount}
                                pageSize={pageSize}
                                pageSizeOptions={pageSizeOptions}
                                isFetching={isFetching}
                                onPageChange={setPage}
                                onPageSizeChange={setPageSize}
                            />
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default MyProjects;
