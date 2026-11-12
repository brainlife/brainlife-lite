import CatalogLayout from '@/components/Layout/CatalogLayout';
import { formatResultCount } from '@/components/Layout/formatResultCount';
import PageSectionList from '@/components/Layout/PageSectionList';
import { publicationQueries } from '@/hooks/publicationQueries';
import { Alert } from '@mui/material';
import PublicationFilters from './components/PublicationFilters';
import PublicationListItem from './components/PublicationListItem';
import PublicationsSkeleton from './components/PublicationsSkeleton';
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
    } = useSearchPublications(publicationQueries.list());

    const filteredCount = filteredPublications.length;
    const hasNoPublications = !isLoading && publications.length === 0;

    return (
        <CatalogLayout
            title="Public Publications"
            description="Browse publications from Brainlife projects — datasets, analyses, and reproducible workflows shared with the community."
            error={
                isError
                    ? 'There was an error loading publications. Please refresh the page or try again later.'
                    : undefined
            }
            empty={!isError && hasNoPublications ? 'No publications are available yet.' : undefined}
            filters={
                <PublicationFilters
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
            {isLoading && <PublicationsSkeleton />}
            {!isLoading && filteredCount === 0 && (
                <Alert severity="info">No publications match your search. Try adjusting your filters.</Alert>
            )}
            {!isLoading && filteredCount > 0 && (
                <PageSectionList>
                    {filteredPublications.map((publication) => (
                        <PublicationListItem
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
