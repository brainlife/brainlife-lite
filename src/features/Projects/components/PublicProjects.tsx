import Page from '@/components/Layout/Page';
import { Alert, Box, Paper, Typography } from '@mui/material';
import useSearchPublicProjects from '../hooks/useSearchPublicProjects';
import ProjectFilters from './ProjectFilters';
import ProjectsLoadingSkeleton from './ProjectsLoadingSkeleton';
import ProjectsList from './ProjectsList';
import PageSection from '@/components/Layout/PageSection';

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

    if (isError) {
        return (
            <Page>
                <Alert severity="error">
                    There was an error loading projects. Please refresh the page or try again later.
                </Alert>
            </Page>
        );
    }

    const projectCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} project${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} projects`;

    return (
        <Page title="Public Projects" description="Browse public projects shared with the Brainlife community.">
            {hasNoProjects ? (
                <Typography color="warning">Did not find any public projects</Typography>
            ) : (
                <Box sx={{ minWidth: 0, width: '100%' }}>
                    <PageSection>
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
                    </PageSection>

                    <Typography variant="body2" color="text.secondary" sx={{ my: 2, whiteSpace: 'nowrap' }}>
                        {projectCountLabel}
                    </Typography>

                    {isLoading && <ProjectsLoadingSkeleton />}

                    {!isLoading && !isFetching && filteredCount === 0 && (
                        <Alert severity="info">No projects match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
                            <ProjectsList projects={projects} />
                        </Box>
                    )}
                </Box>
            )}
        </Page>
    );
}

export default PublicProjects;
