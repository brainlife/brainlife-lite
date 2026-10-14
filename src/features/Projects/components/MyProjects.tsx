import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import NewProjectModal from '@/components/NewProjectModal';
import {
    Alert,
    Box,
    Button,
    FormControl,
    InputAdornment,
    InputLabel,
    MenuItem,
    Pagination,
    Paper,
    Select,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProjectSortBy, ProjectSortDirection } from '@/hooks/projectQueries';
import useSearchMyProjects from '../hooks/useSearchMyProjects';
import MyProjectsFilters from './MyProjectsFilters';
import ProjectSection from './ProjectSection';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';

function MyProjects() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a project' });
        } else {
            setIsNewProjectModalOpen(true);
        }

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [auth.payload.sub, enqueueSnackbar, searchParams, setSearchParams]);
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
            <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
                <Alert severity="error">
                    There was an error loading projects. Please refresh the page or try again later.
                </Alert>
            </Box>
        );
    }

    const projectCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} project${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} projects`;

    return (
        <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
            <Stack sx={{ mb: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <Typography variant="h5" color="primary.main" sx={{ mb: 1 }}>
                        My Projects
                    </Typography>
                    <Button
                        onClick={() => setIsNewProjectModalOpen(true)}
                        variant="contained"
                        disableElevation
                        startIcon={<Plus size={16} />}
                        sx={{ flexShrink: 0 }}
                    >
                        Project
                    </Button>
                </Box>
                <Typography variant="body1" color="text.secondary">
                    Search and filter projects you administer, contribute to, or follow as a guest.
                </Typography>
            </Stack>

            {hasNoProjects ? (
                <Typography color="warning">You are not part of any projects yet.</Typography>
            ) : (
                <Box sx={{ minWidth: 0, width: '100%' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2,
                            mb: 2,
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Stack spacing={2}>
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
                                <InputDebounced
                                    size="medium"
                                    debounceMs={250}
                                    value={filters.search}
                                    onDebouncedChange={(search) => setFilters({ ...filters, search })}
                                    placeholder="Search by name or description..."
                                    sx={{ flex: '1 1 220px', minWidth: 180 }}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Search size={16} />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />

                                <FormControl size="medium" sx={{ flex: '0 1 160px', minWidth: 140 }}>
                                    <InputLabel id="my-projects-sort-label">Sort by</InputLabel>
                                    <Select
                                        labelId="my-projects-sort-label"
                                        label="Sort by"
                                        value={filters.sortBy}
                                        onChange={(event) =>
                                            setFilters({ ...filters, sortBy: event.target.value as ProjectSortBy })
                                        }
                                    >
                                        <MenuItem value="create_date">Date created</MenuItem>
                                        <MenuItem value="update_date">Date last updated</MenuItem>
                                        <MenuItem value="name">Name</MenuItem>
                                    </Select>
                                </FormControl>

                                <FormControl size="medium" sx={{ width: 96, flexShrink: 0 }}>
                                    <InputLabel id="my-projects-sort-direction-label">Order</InputLabel>
                                    <Select
                                        labelId="my-projects-sort-direction-label"
                                        label="Order"
                                        value={filters.sortDirection}
                                        onChange={(event) =>
                                            setFilters({
                                                ...filters,
                                                sortDirection: event.target.value as ProjectSortDirection,
                                            })
                                        }
                                    >
                                        <MenuItem value="asc">ASC</MenuItem>
                                        <MenuItem value="desc">DESC</MenuItem>
                                    </Select>
                                </FormControl>
                            </Stack>

                            <MyProjectsFilters
                                filters={filters}
                                filterOptions={filterOptions}
                                isLoadingApps={isLoadingApps}
                                isLoadingDatatypes={isLoadingDatatypes}
                                isLoadingUsers={isLoadingUsers}
                                isLoadingResources={isLoadingResources}
                                onFiltersChange={setFilters}
                                onClearFilters={clearFilters}
                            />

                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 2,
                                    flexWrap: 'wrap',
                                }}
                            >
                                <Pagination
                                    size="small"
                                    count={Math.max(pageCount, 1)}
                                    boundaryCount={1}
                                    siblingCount={1}
                                    page={pageIndex + 1}
                                    onChange={(_, value) => setPage(value - 1)}
                                    disabled={isFetching}
                                />
                                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                                    {projectCountLabel}
                                </Typography>
                            </Box>
                        </Stack>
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
            )}

            <NewProjectModal isOpen={isNewProjectModalOpen} onClose={() => setIsNewProjectModalOpen(false)} />
        </Box>
    );
}

export default MyProjects;
