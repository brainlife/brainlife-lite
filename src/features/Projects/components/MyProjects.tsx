import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import NewProjectModal from '@/components/NewProjectModal';
import {
    Alert,
    Box,
    Button,
    InputAdornment,
    Pagination,
    Paper,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import useSearchMyProjects from '../hooks/useSearchMyProjects';
import MyProjectsFilters from './MyProjectsFilters';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function MyProjects() {
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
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

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack sx={{ mb: 4 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 1,
                    }}
                >
                    <Typography variant="h5" color="section.projects" fontWeight={700}>
                        My Projects
                    </Typography>
                    <Button
                        onClick={() => setIsNewProjectModalOpen(true)}
                        variant="contained"
                        disableElevation
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        New Project
                    </Button>
                </Box>
                <Typography variant="body1" color="section.projects">
                    Search and filter projects you administer, contribute to, or follow as a guest.
                </Typography>
            </Stack>

            {hasNoProjects ? (
                <Typography color="warning">You are not part of any projects yet.</Typography>
            ) : (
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
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                mb: 2,
                                bgcolor: 'common.white',
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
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

                            <Pagination
                                size="small"
                                count={Math.max(pageCount, 1)}
                                boundaryCount={1}
                                sx={{ mt: 1 }}
                                siblingCount={1}
                                page={pageIndex + 1}
                                onChange={(_, value) => setPage(value - 1)}
                                disabled={isFetching}
                            />
                        </Paper>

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
                                <TablePagination
                                    component="div"
                                    count={filteredCount}
                                    page={pageIndex}
                                    onPageChange={(_event, nextPage) => setPage(nextPage)}
                                    rowsPerPage={pageSize}
                                    onRowsPerPageChange={(event) => setPageSize(Number(event.target.value))}
                                    rowsPerPageOptions={[...pageSizeOptions]}
                                    disabled={isFetching}
                                    slotProps={{
                                        select: { disabled: isFetching },
                                    }}
                                    sx={{
                                        overflow: 'visible',
                                        '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                                        '& .MuiTablePagination-spacer': { display: 'none' },
                                    }}
                                />
                            </Box>
                        )}
                    </Box>
                </Box>
            )}

            <NewProjectModal isOpen={isNewProjectModalOpen} onClose={() => setIsNewProjectModalOpen(false)} />
        </Box>
    );
}

export default MyProjects;
