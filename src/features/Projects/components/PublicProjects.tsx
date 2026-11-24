import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import { Alert, Box } from '@mui/material';
import useSearchPublicProjects from '../hooks/useSearchPublicProjects';
import ProjectFilters from './ProjectFilters';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsList from './ProjectsList';

function PublicProjects() {
    const {
        filters,
        setFilters,
        clearFilters,
        filterOptions,
        projects,
        filteredCount,
        totalCount,
        isLoading,
        isFetching,
        isError,
        isLoadingApps,
        isLoadingDatatypes,
        hasNoProjects,
    } = useSearchPublicProjects();

    return (
        <CatalogLayout
            title="Public Projects"
            description="Browse public projects shared with the brainlife.io community."
            error={
                isError ? 'There was an error loading projects. Please refresh the page or try again later.' : undefined
            }
            empty={!isError && hasNoProjects ? 'Did not find any public projects' : undefined}
            filters={
                <ProjectFilters
                    filters={filters}
                    filterOptions={filterOptions}
                    showResources={false}
                    showAccess={false}
                    isLoadingApps={isLoadingApps}
                    isLoadingDatatypes={isLoadingDatatypes}
                    onFiltersChange={setFilters}
                    onClearFilters={clearFilters}
                />
            }
            countLabel={formatResultCount(filteredCount, totalCount, 'project')}
        >
            {isLoading && <ProjectsLoadingSkeleton />}
            {!isLoading && !isFetching && filteredCount === 0 && (
                <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
            )}
            {!isLoading && filteredCount > 0 && (
                <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                    <ProjectsList projects={projects} />
                </Box>
            )}
        </CatalogLayout>
    );
}

export default PublicProjects;
