import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import PageSectionList from '@/components/Layout/PageSectionList';
import { Alert } from '@mui/material';
import ResearchPublicationFilters from './components/ResearchPublicationFilters';
import ResearchPublicationListItem from './components/ResearchPublicationListItem';
import ResearchPublicationsSkeleton from './components/ResearchPublicationsSkeleton';
import useSearchPublications from './hooks/useSearchPublications';

function PublicPublications() {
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
    const hasNoPublications = !isLoading && publications.length === 0;

    return (
        <CatalogLayout
            title="Public Publications"
            description="Browse publications from brainlife.io projects — datasets, analyses, and reproducible workflows shared with the community."
            error={
                isError
                    ? 'There was an error loading publications. Please refresh the page or try again later.'
                    : undefined
            }
            empty={!isError && hasNoPublications ? 'No publications are available yet.' : undefined}
            filters={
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
            }
            countLabel={formatResultCount(filteredCount, totalCount, 'publication')}
        >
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
        </CatalogLayout>
    );
}

export default PublicPublications;
