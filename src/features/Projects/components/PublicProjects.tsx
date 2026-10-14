import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import PaginationBar from '@/components/PaginationBar';
import { Alert, Box, InputAdornment, Stack, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import useSearchPublicProjects from '../hooks/useSearchPublicProjects';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import PublicProjectsFilters from './PublicProjectsFilters';

function PublicProjects() {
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
        hasNoProjects,
    } = useSearchPublicProjects();

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
                <Alert severity="error">
                    There was an error loading projects. Please refresh the page or try again later.
                </Alert>
            </Box>
        );
    }

    if (hasNoProjects) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
                <Typography display="inline" color="warning">
                    Did not find any public projects
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
            <Stack sx={{ mb: 2 }}>
                <Typography variant="h5" color="primary.main" sx={{ mb: 1 }}>
                    Public Projects
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Browse public projects shared with the Brainlife community.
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
                    <PublicProjectsFilters
                        filters={filters}
                        filterOptions={filterOptions}
                        isLoadingApps={isLoadingApps}
                        isLoadingDatatypes={isLoadingDatatypes}
                        isLoadingUsers={isLoadingUsers}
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
                        placeholder="Search by name, description, group, people, or datatypes..."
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
                        disabled={isFetching}
                        onPageChange={setPage}
                        onPageSizeChange={setPageSize}
                    />

                    {isLoading && <ProjectsLoadingSkeleton />}

                    {!isLoading && filteredCount === 0 && (
                        <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                            <ProjectSection
                                projects={projects}
                                filteredProjects={projects}
                                searchTerm={filters.search}
                                filtersActive={filtersActive}
                                emptyMessage="Did not find any public projects"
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
                                disabled={isFetching}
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

export default PublicProjects;
