import Page from '@/components/Layout/Page';
import PageSection from '@/components/Layout/PageSection';
import PageSectionList from '@/components/Layout/PageSectionList';
import { Alert, Box, Typography } from '@mui/material';
import ResearchPublicationFilters from './components/ResearchPublicationFilters';
import ResearchPublicationListItem from './components/ResearchPublicationListItem';
import ResearchPublicationsSkeleton from './components/ResearchPublicationsSkeleton';
import useSearchPublications from './hooks/useSearchPublications';

function ResearchPage() {
    const {
        setFilters,
        clearFilters,
        filters,
        filterOptions,
        filteredPublications,
        publications,
        totalCount,
        isLoading,
        isError,
        isLoadingAuthors,
        isLoadingDatatypes,
        isLoadingApps,
        authorIds,
        projectsMap,
        usersMap,
        appsMap,
    } = useSearchPublications();

    const filteredCount = filteredPublications.length;
    const publicationCountLabel =
        filteredCount === totalCount
            ? `${filteredCount} publication${filteredCount === 1 ? '' : 's'}`
            : `Showing ${filteredCount} of ${totalCount} publications`;
    const hasNoPublications = !isLoading && publications.length === 0;

    return (
        <Page
            title="Research"
            description="Browse publications from Brainlife projects — datasets, analyses, and reproducible workflows shared with the community."
        >
            {isError && (
                <Alert severity="error">
                    There was an error loading publications. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && hasNoPublications && (
                <Typography color="warning">No publications are available yet.</Typography>
            )}

            {!isError && !hasNoPublications && (
                <Box sx={{ minWidth: 0, width: '100%' }}>
                    <PageSection>
                        <ResearchPublicationFilters
                            filters={filters}
                            filterOptions={filterOptions}
                            authorIds={authorIds}
                            isLoadingAuthors={isLoadingAuthors}
                            isLoadingDatatypes={isLoadingDatatypes}
                            isLoadingApps={isLoadingApps}
                            onFiltersChange={setFilters}
                            onClearFilters={clearFilters}
                        />
                    </PageSection>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', my: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                            {publicationCountLabel}
                        </Typography>
                    </Box>

                    {isLoading && <ResearchPublicationsSkeleton />}

                    {!isLoading && filteredCount === 0 && (
                        <Alert severity="info">No publications match your search. Try adjusting your filters.</Alert>
                    )}

                    {!isLoading && filteredCount > 0 && (
                        <PageSectionList>
                            {filteredPublications.map((publication) => (
                                <ResearchPublicationListItem
                                    key={publication._id}
                                    publication={publication}
                                    projectsMap={projectsMap}
                                    usersMap={usersMap}
                                    appsMap={appsMap}
                                    isLoadingAuthors={isLoadingAuthors}
                                />
                            ))}
                        </PageSectionList>
                    )}
                </Box>
            )}
        </Page>
    );
}

export default ResearchPage;
